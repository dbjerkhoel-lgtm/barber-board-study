const STYLE = `
:root{font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#171717;background:#fff;font-synthesis:none;color-scheme:light}
*{box-sizing:border-box}body{margin:28px auto;padding:0 20px;max-width:1100px;line-height:1.5}h1{font-size:28px;line-height:1.2;margin:0 0 16px}h2{font-size:19px;margin:28px 0 12px}p{margin:12px 0}a{color:#174f88;text-underline-offset:3px}a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid #155b9d;outline-offset:3px}button,input{font:inherit}button,.button-link{min-height:46px;padding:10px 16px;border:1px solid #686868;border-radius:4px;background:#eee;color:#171717;cursor:pointer;text-align:center}button:hover:not(:disabled){background:#ddd}button:disabled{cursor:not-allowed;opacity:.55}.primary{color:#fff;background:#252525;border-color:#252525}.primary:hover:not(:disabled){background:#444}.toolbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:18px 0}.toolbar form{margin:0}.button-link{display:inline-flex;align-items:center;justify-content:center;background:#fff;text-decoration:none}.intro{max-width:680px;color:#363636}.muted{color:#555}.status{min-height:24px;overflow-wrap:anywhere}.error{color:#8b1717}pre{white-space:pre-wrap;overflow-wrap:anywhere;padding:16px;border:1px solid #bbb;font:13px/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;margin:20px 0}label{display:block;font-weight:650;margin-bottom:7px}.invite-form{display:flex;align-items:flex-end;gap:10px;max-width:700px}.input-wrap{flex:1;min-width:0}input{width:100%;min-height:46px;border:1px solid #777;border-radius:4px;padding:10px 12px;color:#171717;background:#fff}.people{list-style:none;padding:0;margin:0}.person{padding:15px 0;border-bottom:1px solid #d4d4d4}.person-row{display:flex;align-items:center;justify-content:space-between;gap:14px}.email{font-weight:600;overflow-wrap:anywhere;min-width:0}.role{font-size:14px;color:#555;white-space:nowrap}.person button{flex-shrink:0}.confirm{padding:12px;margin-top:12px;border:1px solid #b6b6b6;background:#f7f7f7}.confirm p{margin:0 0 10px}.confirm-actions{display:flex;gap:10px;flex-wrap:wrap}.warning{background:#fff;color:#861919;border-color:#861919}.note{border-top:1px solid #d4d4d4;padding-top:18px;margin-top:28px;max-width:700px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}[hidden]{display:none!important}
@media(max-width:480px){body{margin:22px auto;padding:0 16px}h1{font-size:26px}.invite-form{display:block}.invite-form>button{margin-top:12px;width:100%}.person-row{align-items:flex-start}.person-row button{padding:9px 13px}.toolbar{align-items:stretch}.toolbar form{flex:1}.toolbar button{width:100%}.button-link{flex:1}.email{font-size:15px}pre{padding:12px}}
`;

function viewScript() {
  'use strict';
  const bank = document.getElementById('bank');
  const status = document.getElementById('status');
  const download = document.getElementById('download');
  const manage = document.getElementById('manage');
  const announce = document.getElementById('announce');
  let generation = 0;
  let hasBank = false;
  let allowed = false;

  function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle('error', error);
    announce.textContent = text;
  }
  function clear(text) {
    generation++;
    bank.textContent = '';
    hasBank = false;
    allowed = false;
    download.disabled = true;
    manage.hidden = true;
    if (text) message(text, true);
  }
  function failure(code) {
    if (code === 401 || code === 403) return "You don't have access to this vault. Ask an admin if you need access.";
    if (code === 503) return 'The vault is unavailable right now. Reload this page to try again.';
    return 'Unable to open the vault. Sign in again or try reloading this page.';
  }
  async function post(path) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: controller.signal });
      if (!response.ok) {
        const error = new Error('Request failed');
        error.status = response.status;
        throw error;
      }
      return response;
    } finally { clearTimeout(timeout); }
  }
  async function refresh() {
    const current = ++generation;
    try {
      const session = await (await post('/vault/session')).json();
      if (current !== generation || document.hidden) return;
      if (!session || typeof session.admin !== 'boolean') throw new Error('Invalid session');
      allowed = true;
      download.disabled = false;
      manage.hidden = session.admin !== true;
      if (!hasBank) {
        const text = await (await post('/vault/file')).text();
        if (current !== generation || document.hidden) return;
        bank.textContent = text;
        hasBank = true;
        message('466 questions.');
      }
    } catch (error) {
      if (current === generation) clear(failure(error.status));
    }
  }
  document.getElementById('download-form').addEventListener('submit', event => {
    if (!allowed || download.disabled) event.preventDefault();
  });
  addEventListener('pagehide', () => clear());
  addEventListener('pageshow', () => { if (!document.hidden) refresh(); });
  addEventListener('focus', () => { if (!document.hidden) refresh(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clear();
    else refresh();
  });
  setInterval(() => { if (!document.hidden) refresh(); }, 15000);
  refresh();
}

function accessScript() {
  'use strict';
  const inviteForm = document.getElementById('invite-form');
  const emailInput = document.getElementById('email');
  const admins = document.getElementById('admins');
  const people = document.getElementById('people');
  const empty = document.getElementById('empty');
  const status = document.getElementById('status');
  const announce = document.getElementById('announce');
  let busy = false;
  let canManage = false;
  let generation = 0;
  let resumeAfterChange = false;

  function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle('error', error);
    announce.textContent = text;
  }
  function updateControls() {
    emailInput.disabled = busy || !canManage;
    for (const button of document.querySelectorAll('button')) button.disabled = busy || !canManage;
  }
  function lock(text) {
    generation++;
    canManage = false;
    admins.replaceChildren();
    people.replaceChildren();
    empty.hidden = true;
    updateControls();
    message(text || 'Loading access list…', Boolean(text));
  }
  function failure(code, mutation = false) {
    if (code === 401 || code === 403) return 'Only the two admins can manage access. Sign in with an admin email.';
    if (code === 400 || code === 422) return 'Enter one valid email address.';
    if (code === 409) return "That change couldn't be made. Check the list and try again.";
    if (code === 503) return 'Access management is unavailable right now. Reload this page to try again.';
    return mutation ? "Couldn't confirm that change. Reload this page to check the list." : 'Unable to load the access list. Sign in again or try reloading this page.';
  }
  async function post(path, body = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal: controller.signal });
      if (!response.ok) {
        const error = new Error('Request failed');
        error.status = response.status;
        throw error;
      }
      if (path === '/vault/access/list') return await response.json();
      return null;
    } finally { clearTimeout(timeout); }
  }
  function row(email, role) {
    const item = document.createElement('li');
    item.className = 'person';
    const line = document.createElement('div');
    line.className = 'person-row';
    const address = document.createElement('span');
    address.className = 'email';
    address.textContent = email;
    line.append(address);
    if (role) {
      const label = document.createElement('span');
      label.className = 'role';
      label.textContent = role;
      line.append(label);
    }
    item.append(line);
    return { item, line };
  }
  function viewerRow(person) {
    const { item, line } = row(person.email);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + person.email);
    const confirmation = document.createElement('div');
    confirmation.className = 'confirm';
    confirmation.hidden = true;
    const question = document.createElement('p');
    question.textContent = 'Remove access for ' + person.email + '?';
    const actions = document.createElement('div');
    actions.className = 'confirm-actions';
    const confirm = document.createElement('button');
    confirm.type = 'button';
    confirm.className = 'warning';
    confirm.textContent = 'Remove access';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Keep access';
    actions.append(confirm, cancel);
    confirmation.append(question, actions);
    remove.addEventListener('click', () => {
      if (busy || !canManage) return;
      confirmation.hidden = false;
      remove.hidden = true;
      confirm.focus();
    });
    cancel.addEventListener('click', () => {
      if (busy) return;
      confirmation.hidden = true;
      remove.hidden = false;
      remove.focus();
    });
    confirm.addEventListener('click', () => change('/vault/access/remove', person.email));
    line.append(remove);
    item.append(confirmation);
    return item;
  }
  async function load() {
    const current = ++generation;
    try {
      const data = await post('/vault/access/list');
      if (current !== generation || document.hidden) return false;
      if (!data || !Array.isArray(data.admins) || !Array.isArray(data.people) ||
          !data.admins.every(email => typeof email === 'string') ||
          !data.people.every(person => person && typeof person.email === 'string')) throw new Error('Invalid list');
      admins.replaceChildren(...data.admins.map(email => row(email, 'Admin').item));
      people.replaceChildren(...data.people.map(viewerRow));
      empty.hidden = data.people.length !== 0;
      canManage = true;
      updateControls();
      if (status.textContent === 'Loading access list…') message('Add someone by email, or remove their access below.');
      return true;
    } catch (error) {
      if (current === generation) lock(failure(error.status));
      return false;
    }
  }
  async function change(path, email) {
    if (busy || !canManage) return;
    busy = true;
    updateControls();
    message(path.endsWith('/invite') ? 'Adding access…' : 'Removing access…');
    try {
      await post(path, { email });
      if (await load()) {
        if (path.endsWith('/invite')) {
          emailInput.value = '';
          message(email + ' can now sign in at /vault with an email code.');
        } else message('Access removed for ' + email + '.');
      }
    } catch (error) {
      if (error.status === 401 || error.status === 403 || error.status === 503) lock(failure(error.status, true));
      else message(failure(error.status, true), true);
    } finally {
      busy = false;
      updateControls();
      if (resumeAfterChange && !document.hidden) {
        resumeAfterChange = false;
        load();
      }
      if (canManage && !document.hidden) emailInput.focus();
    }
  }
  inviteForm.addEventListener('submit', event => {
    event.preventDefault();
    if (inviteForm.reportValidity()) change('/vault/access/invite', emailInput.value.trim());
  });
  addEventListener('pagehide', () => { lock(); emailInput.value = ''; });
  addEventListener('pageshow', () => { if (!document.hidden && !busy) load(); });
  addEventListener('focus', () => { if (!document.hidden && !busy) load(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) lock();
    else if (!busy) load();
    else resumeAfterChange = true;
  });
  load();
}

async function sha256(text) {
  const result = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(result)));
}

export async function shell(page) {
  if (page !== 'view' && page !== 'access') throw new Error('Unknown vault page');
  const script = ('(' + (page === 'view' ? viewScript.toString() : accessScript.toString()) + ')();').replace(/\r\n?/g, '\n');
  const body = page === 'view'
    ? '<main><h1>Private Vault</h1><p id="status" class="status">Opening file…</p><div class="toolbar"><form id="download-form" method="post" action="/vault/file?download=1"><button id="download" type="submit" disabled>Download copy</button></form><a id="manage" class="button-link" href="/vault/access" hidden>Manage access</a></div><pre id="bank" aria-label="Question bank"></pre><p id="announce" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p></main>'
    : '<main><p><a href="/vault">← Private Vault</a></p><h1>Manage access</h1><p class="intro">Add someone by email. They can use an email code to view and download the same bank. Only the two admins can change this list.</p><form id="invite-form" class="invite-form"><div class="input-wrap"><label for="email">Email address</label><input id="email" type="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="254" placeholder="name@example.com" required disabled></div><button class="primary" type="submit" disabled>Invite</button></form><p id="status" class="status">Loading access list…</p><h2>Admins</h2><ul id="admins" class="people" aria-label="Admins"></ul><h2>People with access</h2><p id="empty" class="muted" hidden>No one has been added yet.</p><ul id="people" class="people" aria-label="People with access"></ul><p class="note muted">Removing someone stops new visits and downloads. It cannot remove copies they already downloaded.</p><p id="announce" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p></main>';
  const [styleHash, scriptHash] = await Promise.all([sha256(STYLE), sha256(script)]);
  return {
    html: '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive,nosnippet"><title>Private Vault</title><style>' + STYLE + '</style></head><body>' + body + '<script>' + script + '</script></body></html>',
    csp: "default-src 'none'; script-src 'sha256-" + scriptHash + "'; style-src 'sha256-" + styleHash + "'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
  };
}
