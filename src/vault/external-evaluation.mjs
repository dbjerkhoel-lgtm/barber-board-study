import { createRemoteJWKSet, importJWK, jwtVerify, SignJWT } from 'jose';

const HOST = 'barberboard.handsinthesmoke.com';
const EVALUATE_PATH = '/_vault-auth/evaluate';
const KEYS_PATH = '/_vault-auth/keys';
const MAX_BODY_BYTES = 65536;
const MAX_TOKEN_LENGTH = 64000;

function response(body, status = 200, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'CDN-Cache-Control': 'no-store',
      'Cloudflare-CDN-Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
      'Referrer-Policy': 'same-origin',
      ...extraHeaders
    }
  });
}

function rejected(status = 403, headers) {
  return response(JSON.stringify({ success: false }), status, headers);
}

async function boundedBody(request) {
  const declaredLength = request.headers.get('Content-Length');
  if (declaredLength && (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_BODY_BYTES)) throw new Error('Body rejected');
  if (!request.body) throw new Error('Body rejected');
  const reader = request.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error('Body rejected');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const part of chunks) { bytes.set(part, offset); offset += part.length; }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

function emailFromClaims(claims) {
  if (!claims.identity || typeof claims.identity !== 'object' || Array.isArray(claims.identity)) return null;
  const value = claims.identity.email;
  if (typeof value !== 'string' || value.length > 254 || value.length < 3 || value !== value.trim()) return null;
  const email = value.toLowerCase();
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email)) return null;
  return email;
}

function publicPart(jwk, kid) {
  if (!jwk || jwk.kty !== 'RSA' || typeof jwk.n !== 'string' || typeof jwk.e !== 'string') return null;
  return { kty: 'RSA', n: jwk.n, e: jwk.e, kid, alg: 'RS256', use: 'sig' };
}

/**
 * Cloudflare External Evaluation protocol, separate from origin app JWTs.
 * Only the fixed team's JWKS can verify incoming evaluation tokens. The official
 * protocol documents exp, nonce and identity.email, not mandatory iss/aud/iat.
 * No request token, identity, private key, or error detail is ever logged.
 * isAllowed must read the current primary invite list, without cached grants.
 */
export function createExternalEvaluationHandler({ teamDomain, signingKeyJwk, publicKeyJwk, keyId }, isAllowed, testKeySet) {
  const publicKey = publicPart(publicKeyJwk, keyId);
  const validConfig = /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(teamDomain || '') &&
    typeof keyId === 'string' && /^[A-Za-z0-9_-]{16,128}$/.test(keyId) &&
    publicKey && signingKeyJwk?.kty === 'RSA' && typeof signingKeyJwk.d === 'string' &&
    signingKeyJwk.n === publicKey.n && signingKeyJwk.e === publicKey.e && typeof isAllowed === 'function';
  const teamKeys = validConfig ? (testKeySet || createRemoteJWKSet(new URL(teamDomain + '/cdn-cgi/access/certs'))) : null;
  const signingKey = validConfig ? importJWK(signingKeyJwk, 'RS256').catch(() => null) : Promise.resolve(null);

  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.hostname !== HOST || url.protocol !== 'https:') return rejected();
      if (url.pathname !== EVALUATE_PATH && url.pathname !== KEYS_PATH) return rejected(404);
      if (!validConfig) return rejected(503);
      const privateKey = await signingKey;
      if (!privateKey) return rejected(503);

      if (url.pathname === KEYS_PATH) {
        if (!['GET', 'HEAD'].includes(request.method)) return rejected(405, { Allow: 'GET, HEAD' });
        return response(request.method === 'HEAD' ? null : JSON.stringify({ keys: [publicKey] }));
      }

      if (request.method !== 'POST') return rejected(405, { Allow: 'POST' });
      try {
        const body = await boundedBody(request);
        if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.token !== 'string' ||
          body.token.length < 16 || body.token.length > MAX_TOKEN_LENGTH) return rejected();

        const { payload } = await jwtVerify(body.token, teamKeys, { algorithms: ['RS256'], requiredClaims: ['exp'], clockTolerance: 0 });
        const now = Math.floor(Date.now() / 1000);
        if (!Number.isFinite(payload.exp) || payload.exp <= now || typeof payload.nonce !== 'string' ||
          payload.nonce.length < 1 || payload.nonce.length > 512 || /[\u0000-\u001f\u007f]/.test(payload.nonce)) return rejected();
        const email = emailFromClaims(payload);
        if (!email) return rejected();

        let allowed = false;
        try { allowed = (await isAllowed(email, env)) === true; } catch { /* Database failure denies the decision. */ }
        const issuedAt = Math.floor(Date.now() / 1000);
        const expiry = Math.min(Math.floor(payload.exp), issuedAt + 60);
        if (expiry <= issuedAt) return rejected();
        const token = await new SignJWT({ success: allowed, nonce: payload.nonce })
          .setProtectedHeader({ alg: 'RS256', kid: keyId })
          .setIssuedAt(issuedAt).setExpirationTime(expiry).sign(privateKey);
        return response(JSON.stringify({ token }));
      } catch {
        return rejected();
      }
    }
  };
}
