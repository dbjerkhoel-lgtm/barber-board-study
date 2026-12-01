import {createRemoteJWKSet,jwtVerify} from 'jose';
import {shell} from './ui.mjs';
import {createExternalEvaluationHandler} from './external-evaluation.mjs';

import {ADMINS} from '../../private_config/vault-admins.mjs';
export {ADMINS};
const HOST='barberboard.handsinthesmoke.com';
const ORIGIN='https://'+HOST;
export function normalizeEmail(value){
  if(typeof value!=='string') return null;
  const email=value.trim().toLowerCase();
  if(email.length>254||email.includes('*')||!/^[-a-z0-9.!#$%&'+/=?^_`{|}~]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(email))return null;
  if(email.startsWith('.')||email.includes('..')||email.includes('.@'))return null;
  return email;
}
export function privateHeaders(extra={}){return {
  'Cache-Control':'private, no-store, max-age=0','CDN-Cache-Control':'no-store','Cloudflare-CDN-Cache-Control':'no-store',
  'Pragma':'no-cache','Expires':'0','X-Robots-Tag':'noindex, nofollow, noarchive, nosnippet',
  'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin',
  'Cross-Origin-Resource-Policy':'same-origin','Vary':'Cookie, Cf-Access-Jwt-Assertion',...extra};}
const json=(data,status=200)=>Response.json(data,{status,headers:privateHeaders()});
const deny=(status=403)=>new Response(status===503?'Unable to check access. Please try again.':'Access required.',{status,headers:privateHeaders({'Content-Type':'text/plain; charset=utf-8'})});
function database(env){if(!env.VAULT_ACCESS_DB?.prepare)throw Error('Unavailable');return env.VAULT_ACCESS_DB;}
export async function isAllowed(email,env){
  if(ADMINS.includes(email))return true;
  // Direct binding reads use the primary. Never cache an authorization decision.
  const row=await database(env).prepare('SELECT email FROM vault_invites WHERE email = ? AND active = 1').bind(email).first();
  return !!row;
}
function sameOrigin(request){return request.headers.get('Origin')===ORIGIN&&(!request.headers.get('Sec-Fetch-Site')||request.headers.get('Sec-Fetch-Site')==='same-origin');}
async function inputEmail(request){
  if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return null;
  if(Number(request.headers.get('Content-Length')||0)>1024)return null;
  const reader=request.body?.getReader();if(!reader)return null;
  let text='';const decoder=new TextDecoder();let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){await reader.cancel();return null;}text+=decoder.decode(value,{stream:true});}text+=decoder.decode();}finally{reader.releaseLock();}
  let body;try{body=JSON.parse(text);}catch{return null;}
  if(!body||Array.isArray(body)||Object.keys(body).some(k=>k!=='email'))return null;
  return normalizeEmail(body.email);
}

export function createInviteVaultWorker({bankBytes,teamDomain,audience,evaluation},testKeySet){
  const validConfig=/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(teamDomain||'')&&/^[a-f0-9]{64}$/.test(audience||'');
  const keys=validConfig?(testKeySet||createRemoteJWKSet(new URL(teamDomain+'/cdn-cgi/access/certs'))):null;
  const external=evaluation?createExternalEvaluationHandler({...evaluation,teamDomain,audience},isAllowed,testKeySet):null;
  return {async fetch(request,env){
    const url=new URL(request.url);let path;
    try{path=decodeURIComponent(url.pathname);}catch{return deny();}
    if(path==='/_vault-auth/evaluate'||path==='/_vault-auth/keys'){
      if(url.hostname!==HOST||url.protocol!=='https:'||!validConfig||!external)return deny();
      return external.fetch(request,env);
    }
    if(path!=='/vault'&&!path.startsWith('/vault/'))return env.ASSETS.fetch(request);
    if(url.hostname!==HOST||url.protocol!=='https:'||!validConfig)return deny();
    const token=request.headers.get('Cf-Access-Jwt-Assertion');if(!token||token.length>16384)return deny();
    let email;
    try{
      const {payload}=await jwtVerify(token,keys,{issuer:teamDomain,audience,algorithms:['RS256'],requiredClaims:['iss','aud','exp','iat','sub','email','type'],maxTokenAge:'1h',clockTolerance:0});
      email=normalizeEmail(payload.email);
      if(payload.type!=='app'||!email)return deny();
    }catch{return deny();}
    const admin=ADMINS.includes(email);
    if(path==='/vault/access'||path.startsWith('/vault/access/')){
      // Invitees never receive management data, even for a direct endpoint request.
      if(!admin)return deny();
    }else{
      try{if(!await isAllowed(email,env))return deny();}catch{return deny(503);}
    }
    if(path==='/vault'||path==='/vault/'||path==='/vault/access'||path==='/vault/access/'){
      if(!['GET','HEAD'].includes(request.method))return deny(405);
      const page=await shell(path.startsWith('/vault/access')?'access':'view');
      return new Response(request.method==='HEAD'?null:page.html,{headers:privateHeaders({'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':page.csp})});
    }
    if(request.method!=='POST')return deny(405);
    if(!sameOrigin(request))return deny();
    if(path==='/vault/file'){
      return new Response(bankBytes.slice(),{headers:privateHeaders({'Content-Type':'application/json; charset=utf-8',...(url.searchParams.get('download')==='1'?{'Content-Disposition':'attachment; filename="question-bank.json"'}:{})})});
    }
    if(path==='/vault/session')return json({admin});
    if(path==='/vault/access/list'){
      try{
        const result=await database(env).prepare('SELECT email, created_at AS addedAt FROM vault_invites WHERE active = 1 ORDER BY email').all();
        return json({admins:ADMINS,people:result.results.filter(row=>!ADMINS.includes(row.email))});
      }catch{return json({error:'Unable to load the list. Please try again.'},503);}
    }
    if(path==='/vault/access/invite'||path==='/vault/access/remove'){
      const target=await inputEmail(request);if(!target)return json({error:'Enter a valid email address.'},400);
      if(ADMINS.includes(target))return json({error:'This person is an admin. Both admins keep their access.'},400);
      const now=new Date().toISOString();
      try{
        if(path.endsWith('/invite')){
          await database(env).prepare('INSERT INTO vault_invites (email, active, created_at, created_by, updated_at, updated_by) VALUES (?, 1, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET active = 1, updated_at = excluded.updated_at, updated_by = excluded.updated_by').bind(target,now,email,now,email).run();
          return json({ok:true,email:target});
        }
        await database(env).prepare('UPDATE vault_invites SET active = 0, updated_at = ?, updated_by = ? WHERE email = ?').bind(now,email,target).run();
        return json({ok:true,email:target});
      }catch{return json({error:'Unable to save that change. Please try again.'},503);}
    }
    return deny(404);
  }};
}
