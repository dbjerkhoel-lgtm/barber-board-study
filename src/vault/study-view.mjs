const STYLE = `
@font-face{font-family:VaultDisplay;src:url('/assets/anton-latin.woff2') format('woff2');font-weight:400;font-style:normal;font-display:swap}
:root{color-scheme:dark;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#f4ede1;background:#0b0d0e;font-synthesis:none;--cream:#f4ede1;--muted:#babbb6;--gold:#d7b875;--line:#39403f;--orange:#ef7c37}
*{box-sizing:border-box}body{margin:0;line-height:1.55;background:radial-gradient(ellipse at 85% 0,rgba(191,87,32,.13),transparent 42%),#0b0d0e;min-height:100vh}button,input,select{font:inherit}button,a,input,select{-webkit-tap-highlight-color:transparent}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,[role=button]:focus-visible{outline:3px solid #efa94d;outline-offset:4px}button,.button-link{min-height:46px;padding:10px 17px;border:1px solid #665b43;border-radius:8px;background:#26251f;color:var(--cream);cursor:pointer;font-weight:650}button:hover:not(:disabled),.button-link:hover{background:#353128;border-color:var(--gold)}button:disabled{opacity:.43;cursor:not-allowed}.button-link{display:inline-flex;align-items:center;justify-content:center;text-decoration:none}.primary{background:#d7b875;color:#171713;border-color:#e5c88c}.primary:hover:not(:disabled){background:#e5c88c}.quiet{background:transparent;border-color:#4e5551}.wrap{width:min(1160px,100%);margin:0 auto;padding:34px 24px 48px}.vault-header{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:0 0 27px;border-bottom:1px solid var(--line)}h1{font-family:VaultDisplay,Impact,sans-serif;font-weight:400;font-size:clamp(40px,6vw,64px);letter-spacing:.015em;line-height:1.05;text-transform:uppercase;margin:0 0 10px}h1:before{content:"";display:block;width:42px;height:3px;background:var(--orange);box-shadow:0 0 17px rgba(239,124,55,.65);margin:0 0 18px}.count{margin:0;color:var(--gold);font-size:15px;letter-spacing:.035em}.actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.actions form{margin:0}.tools{padding:25px 0 21px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:17px 24px;align-items:end}.search-wrap{max-width:660px}label,.control-label{display:block;font-size:14px;font-weight:650;color:var(--cream);margin-bottom:8px}.search-input{width:100%;min-height:48px;padding:11px 14px;border:1px solid #49514c;border-radius:8px;background:#131819;color:var(--cream)}.search-input::placeholder{color:#9da39e}.modes{display:flex;gap:4px;padding:4px;border:1px solid #424a45;border-radius:10px;background:#111516}.modes button{border:0;background:transparent;min-width:88px;padding:8px 13px}.modes button[aria-pressed=true]{background:#d7b875;color:#171713}.tools-bottom{display:flex;align-items:center;justify-content:space-between;gap:14px;grid-column:1/-1}.results-count{margin:0;color:var(--muted);font-size:14px}.status{margin:0 0 18px;color:var(--muted);min-height:24px}.status:empty{display:none}.status.error{color:#ffc8b6;background:#291b17;border:1px solid #704334;border-radius:8px;padding:13px 16px}.questions{display:grid;gap:19px}.question-card{background:linear-gradient(145deg,#1c2323,#171d1e);border:1px solid #38413e;border-radius:15px;padding:24px;box-shadow:0 9px 27px rgba(0,0,0,.16);min-width:0}.card-top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:16px}.question-number{font-size:13px;font-weight:750;letter-spacing:.1em;text-transform:uppercase;color:var(--gold)}.question{font-size:clamp(18px,2.5vw,23px);line-height:1.5;font-weight:650;white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 21px}.choices{display:grid;gap:10px;list-style:none;padding:0;margin:0}.choice{display:grid;grid-template-columns:30px minmax(0,1fr);align-items:start;gap:10px;padding:13px 15px;border:1px solid #3b4540;border-radius:10px;background:#111718;min-height:50px}.choice-letter{display:inline-flex;align-items:center;justify-content:center;width:28px;min-height:28px;border:1px solid #5e624e;border-radius:5px;color:#e0c488;font-weight:750;font-size:13px;overflow-wrap:anywhere}.choice-text{padding-top:1px;color:#ece8df;white-space:pre-wrap;overflow-wrap:anywhere}.answer-toggle{margin-top:19px;color:#e6cd98;background:#22281f;border-color:#68714c}.answer{margin-top:19px;padding:18px 20px;border:1px solid #6f664c;border-left:3px solid var(--gold);border-radius:8px;background:#23251e;overflow-wrap:anywhere}.answer-label{display:block;color:#e0c58d;font-size:12px;font-weight:750;letter-spacing:.075em;text-transform:uppercase;margin:0 0 6px}.answer-text{margin:0;white-space:pre-wrap}.answer-key{display:flex;align-items:baseline;gap:9px;margin:14px 0 0}.answer-key .answer-label{margin:0}.recorded-key{font-weight:750;color:var(--cream);white-space:pre-wrap}.correct-choice{margin-top:14px}.helper{margin:0;color:var(--muted);font-size:14px}.no-choices{margin-top:12px}.empty{padding:36px 22px;border:1px dashed #545c52;border-radius:12px;text-align:center;color:#d0d1c7}.flash-tools{display:flex;gap:15px;align-items:center;justify-content:space-between;padding:0 0 17px;flex-wrap:wrap}.flash-counter{margin:0;color:var(--gold);font-weight:700}.jump{display:flex;align-items:center;gap:10px}.jump label{margin:0;color:var(--muted)}select{min-height:46px;max-width:190px;padding:9px 35px 9px 12px;border:1px solid #59624f;border-radius:8px;background:#17201e;color:var(--cream)}.flash-card{cursor:pointer;transition:border-color .16s ease,box-shadow .16s ease}.flash-card:hover{border-color:#9c885b;box-shadow:0 9px 30px rgba(0,0,0,.2),0 0 22px rgba(194,125,44,.05)}.flash-hint{padding-top:19px;margin:0;color:#d6c69d;font-size:14px}.flash-nav{display:flex;justify-content:space-between;gap:16px;margin-top:18px}.flash-nav button{min-width:130px}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}[hidden]{display:none!important}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
@media(max-width:620px){.wrap{padding:24px 16px 34px}.vault-header{display:block;padding-bottom:23px}.actions{margin-top:23px;align-items:stretch}.actions form{flex:1}.actions button{width:100%}.actions .button-link{flex:1}.tools{grid-template-columns:1fr;gap:17px;padding-top:21px}.search-wrap{max-width:none}.mode-wrap{justify-self:start}.tools-bottom{align-items:flex-start}.tools-bottom button{min-height:44px;padding:8px 12px;font-size:14px}.results-count{padding-top:10px}.question-card{padding:19px 16px;border-radius:12px}.question{font-size:19px;margin-bottom:18px}.choice{grid-template-columns:28px minmax(0,1fr);gap:9px;padding:12px 11px}.choice-text{font-size:15px}.answer{padding:15px 13px}.flash-tools{align-items:flex-start;gap:13px}.jump{gap:8px}.jump label{font-size:13px}.jump select{max-width:156px;font-size:14px}.flash-nav button{min-width:110px}.flash-counter{padding-top:9px}.card-top{margin-bottom:13px}}

/* Private study presentation; layout order and behavior remain unchanged. */
:root{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;--cream:#f7f0e4;--muted:#b6b6af;--gold:#e3c58f;--line:#363b3b;--orange:#f47a32;color:var(--cream)}
body{background:radial-gradient(ellipse at 88% 0,rgba(244,122,50,.075),transparent 44%),radial-gradient(ellipse at 20% 15%,rgba(247,240,228,.018),transparent 55%),#0b0d0e}
.wrap{padding:24px 24px 42px}
.vault-header{align-items:center;gap:20px;padding-bottom:16px}
h1{position:relative;font-family:VaultDisplay,Impact,"Arial Narrow",sans-serif;font-size:32px;line-height:1.08;letter-spacing:.025em;color:#fff5e6;padding-left:12px;margin:0 0 4px}
h1:before{position:absolute;left:0;top:2px;bottom:2px;width:3px;height:auto;margin:0;border-radius:2px;background:linear-gradient(#f7ba80,#fa7830);box-shadow:0 0 12px rgba(250,120,48,.38)}
.count{font-size:12px;line-height:1.5;font-weight:650;letter-spacing:.065em;color:#d9c39c}
.actions{gap:8px}
.actions button,.actions .button-link{min-height:46px;white-space:nowrap;font-size:13px;line-height:1.25;padding:10px 12px;border-radius:7px}
.primary{color:#211008;background:linear-gradient(115deg,#ff9956,#f4762c);border-color:#ffac73;box-shadow:inset 0 1px 0 rgba(255,245,230,.2),0 4px 15px rgba(244,118,44,.12)}
.primary:hover:not(:disabled){background:linear-gradient(115deg,#ffad73,#fa823d);border-color:#ffd1af}
.button-link{background:#151a1b;border-color:#4b4e47;box-shadow:inset 0 1px 0 rgba(247,240,228,.025)}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,[role=button]:focus-visible{outline-color:#f7ba80}
.tools{padding:18px 0 17px;gap:12px 22px}
.tools label,.tools .control-label{font-size:13px;line-height:1.25;margin-bottom:6px;color:#e4d8bf}
.search-input{min-height:46px;background:#141a1b;border-color:#424a46;box-shadow:inset 0 1px 4px rgba(0,0,0,.16)}
.search-input::placeholder{color:#a0a69f}
.modes{padding:3px;background:#111617;border-color:#3a4240;border-radius:8px}
.modes button{min-height:44px;border-radius:5px;padding:7px 13px}
.modes button[aria-pressed=true]{background:#30271e;color:#ffbd8b;box-shadow:inset 0 0 0 1px rgba(244,122,50,.45)}
.tools-bottom{gap:12px;align-items:center}
.results-count{font-size:13px;color:#b6b6af}
.questions{gap:18px}
.question-card{background:linear-gradient(150deg,#202526,#191d1e);border:1px solid #3e4642;border-top-color:#56584b;border-radius:12px;padding:24px;box-shadow:0 10px 28px rgba(0,0,0,.2),inset 0 1px 0 rgba(247,240,228,.025)}
.card-top{margin-bottom:14px}
.question-number{display:inline-flex;align-items:center;gap:8px;color:#efd6a3;font-size:12px;letter-spacing:.095em;font-weight:750}
.question-number:before{content:"";width:5px;height:5px;flex:0 0 5px;border-radius:50%;background:#fa7830;box-shadow:0 0 8px rgba(250,120,48,.42)}
.question{font-size:21px;line-height:1.48;margin-bottom:18px;color:#f7f0e4;letter-spacing:-.012em}
.choices{gap:9px}
.choice{grid-template-columns:30px minmax(0,1fr);gap:11px;padding:12px 14px;min-height:50px;background:linear-gradient(135deg,#111718,#141a1b);border-color:#343d39;border-radius:9px;box-shadow:inset 0 1px 0 rgba(247,240,228,.012)}
.choice-letter{width:29px;min-height:29px;border-radius:6px;color:#efd1a0;border-color:#6e654d;background:rgba(227,197,143,.055);font-size:13px}
.choice-text{color:#eeeae2;line-height:1.55;padding-top:1px}
.answer-toggle{margin-top:18px;border-color:rgba(244,122,50,.38);background:rgba(244,122,50,.075);color:#f7c69f;border-radius:7px}
.answer-toggle:hover:not(:disabled){background:rgba(244,122,50,.13);border-color:#e5975e}
.answer{background:#22251f;border-color:#656047;border-left:3px solid #e3c58f;border-radius:8px}
.answer-label{color:#e6c58c}
.flash-card:hover{border-color:#b27d52;box-shadow:0 10px 30px rgba(0,0,0,.23),0 0 22px rgba(244,122,50,.04)}
.flash-counter{color:#e6c58c}
@media(max-width:620px){
  .wrap{padding:16px 16px 32px}
  .vault-header{padding-bottom:14px}
  h1{font-size:26px;margin-bottom:3px;padding-left:10px}
  h1:before{width:2px;top:1px;bottom:1px}
  .count{font-size:12px}
  .actions{margin-top:12px;gap:8px}
  .actions form,.actions .button-link{flex:1 1 0;min-width:0}
  .actions button,.actions .button-link{min-height:44px;padding:10px 9px;font-size:13px}
  .tools{padding:16px 0 14px;gap:12px}
  .tools-bottom{align-items:center}
  .results-count{padding-top:0}
  .question-card{padding:18px 16px;border-radius:11px}
  .card-top{margin-bottom:12px}
  .question{font-size:18px;line-height:1.48;margin-bottom:16px}
  .choice{grid-template-columns:28px minmax(0,1fr);gap:10px;padding:12px 11px}
  .choice-letter{width:28px;min-height:28px}
  .choice-text{font-size:15px}
}
`;

const SCRIPT = String.raw`(() => {
  'use strict';
  const bankArea = document.getElementById('bank');
  const status = document.getElementById('status');
  const download = document.getElementById('download');
  const manage = document.getElementById('manage');
  const search = document.getElementById('search');
  const modes = { list: document.getElementById('mode-list'), flash: document.getElementById('mode-flash') };
  const showAll = document.getElementById('show-all');
  const resultCount = document.getElementById('result-count');
  const announce = document.getElementById('announce');
  let records = [];
  let byId = new Map();
  let filtered = [];
  let revealed = new Set();
  let mode = 'list';
  let flashIndex = 0;
  let flashAnswer = false;
  let generation = 0;
  let loaded = false;
  let allowed = false;

  function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle('error', error);
    announce.textContent = text;
  }
  function clear(text) {
    generation++;
    records = [];
    byId = new Map();
    filtered = [];
    revealed = new Set();
    flashIndex = 0;
    flashAnswer = false;
    loaded = false;
    allowed = false;
    bankArea.replaceChildren();
    resultCount.textContent = '';
    download.disabled = true;
    manage.hidden = true;
    search.disabled = true;
    showAll.disabled = true;
    modes.list.disabled = true;
    modes.flash.disabled = true;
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
  function validateBank(value) {
    if (!Array.isArray(value) || value.length !== 466) throw new Error('Unexpected bank');
    const ids = new Set();
    for (const item of value) {
      if (!item || !Number.isInteger(item.id) || ids.has(item.id) || typeof item.question !== 'string' ||
          !item.choices || typeof item.choices !== 'object' || Array.isArray(item.choices) ||
          typeof item.answerText !== 'string' || !(item.correct === null || typeof item.correct === 'string') ||
          Object.entries(item.choices).some(([letter, text]) => typeof letter !== 'string' || typeof text !== 'string') ||
          (item.correct !== null && !Object.prototype.hasOwnProperty.call(item.choices, item.correct))) throw new Error('Unexpected record');
      ids.add(item.id);
    }
    return value;
  }
  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function part(tag, name, text, className) {
    const node = element(tag, className, text);
    node.dataset.part = name;
    return node;
  }
  function answer(item, id) {
    const box = element('div', 'answer');
    box.id = id;
    box.hidden = true;
    const storedText = part('p', 'answerText', item.answerText, 'answer-text');
    if (item.answerText === '') storedText.hidden = true;
    else box.append(element('span', 'answer-label', 'Recorded answer'));
    const hasKey = item.correct !== null;
    const keyedText = hasKey ? item.choices[item.correct] : null;
    if (hasKey && keyedText === item.answerText && item.answerText !== '') {
      storedText.textContent = '';
      storedText.append(part('span', 'correctChoice', keyedText));
    }
    box.append(storedText);
    if (hasKey) {
      const key = element('div', 'answer-key');
      key.append(element('span', 'answer-label', 'Recorded key'), part('span', 'correct', item.correct, 'recorded-key'));
      box.append(key);
      if (keyedText !== item.answerText || item.answerText === '') {
        const keyed = element('div', 'correct-choice');
        keyed.append(element('span', 'answer-label', 'Keyed choice'), part('p', 'correctChoice', keyedText, 'answer-text'));
        box.append(keyed);
      }
    }
    if (item.answerText === '' && !hasKey) box.append(element('p', 'helper', 'No answer recorded.'));
    return box;
  }
  function card(item, flash = false) {
    const article = element('article', 'question-card' + (flash ? ' flash-card' : ''));
    article.dataset.questionId = String(item.id);
    const top = element('div', 'card-top');
    top.append(element('span', 'question-number', 'Question ' + item.id));
    article.append(top, part('h2', 'question', item.question, 'question'));
    const entries = Object.entries(item.choices);
    if (entries.length) {
      const choices = element('ul', 'choices');
      for (const [letter, text] of entries) {
        const choice = element('li', 'choice');
        const value = part('span', 'choice', text, 'choice-text');
        value.dataset.letter = letter;
        choice.append(element('span', 'choice-letter', letter), value);
        choices.append(choice);
      }
      article.append(choices);
    } else article.append(element('p', 'helper no-choices', 'No choices recorded.'));
    const answerId = 'answer-' + mode + '-' + item.id;
    const details = answer(item, answerId);
    if (flash) {
      article.setAttribute('role', 'button');
      article.tabIndex = 0;
      article.setAttribute('aria-controls', answerId);
      article.setAttribute('aria-expanded', String(flashAnswer));
      const questionSide = [article.querySelector('[data-part="question"]'), article.querySelector('.choices'), article.querySelector('.no-choices')].filter(Boolean);
      function syncFace() {
        details.hidden = !flashAnswer;
        for (const node of questionSide) node.hidden = flashAnswer;
      }
      syncFace();
      const hint = element('p', 'flash-hint', flashAnswer ? 'Tap card to hide answer.' : 'Tap card to show answer.');
      article.append(details, hint);
      function flip() {
        flashAnswer = !flashAnswer;
        syncFace();
        article.setAttribute('aria-expanded', String(flashAnswer));
        hint.textContent = flashAnswer ? 'Tap card to hide answer.' : 'Tap card to show answer.';
        announce.textContent = flashAnswer ? 'Answer shown.' : 'Answer hidden.';
      }
      article.addEventListener('click', flip);
      article.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); flip(); }
      });
    } else {
      const button = element('button', 'answer-toggle', revealed.has(item.id) ? 'Hide answer' : 'Show answer');
      button.type = 'button';
      button.dataset.answerToggle = String(item.id);
      button.setAttribute('aria-controls', answerId);
      button.setAttribute('aria-expanded', String(revealed.has(item.id)));
      details.hidden = !revealed.has(item.id);
      button.addEventListener('click', () => {
        if (revealed.has(item.id)) revealed.delete(item.id);
        else revealed.add(item.id);
        updateListAnswers();
      });
      article.append(button, details);
    }
    return article;
  }
  function updateListAnswers() {
    showAll.textContent = revealed.size === records.length ? 'Hide all answers' : 'Show all answers';
    showAll.setAttribute('aria-pressed', String(records.length > 0 && revealed.size === records.length));
    for (const article of bankArea.querySelectorAll('[data-question-id]')) {
      const id = Number(article.dataset.questionId);
      const item = byId.get(id);
      const button = article.querySelector('[data-answer-toggle]');
      if (!item || !button) continue;
      const visible = revealed.has(id);
      button.textContent = visible ? 'Hide answer' : 'Show answer';
      button.setAttribute('aria-expanded', String(visible));
      article.querySelector('.answer').hidden = !visible;
    }
  }
  function move(index) {
    flashIndex = index;
    flashAnswer = false;
    render();
  }
  function render() {
    bankArea.replaceChildren();
    modes.list.setAttribute('aria-pressed', String(mode === 'list'));
    modes.flash.setAttribute('aria-pressed', String(mode === 'flash'));
    showAll.hidden = mode !== 'list';
    resultCount.textContent = filtered.length === records.length ? records.length + ' questions' : filtered.length + ' of ' + records.length + ' questions';
    if (!filtered.length) {
      bankArea.append(element('p', 'empty', 'No questions match your search.'));
      updateListAnswers();
      return;
    }
    if (mode === 'list') {
      const list = element('div', 'questions');
      const fragment = document.createDocumentFragment();
      for (const item of filtered) fragment.append(card(item));
      list.append(fragment);
      bankArea.append(list);
      updateListAnswers();
      return;
    }
    flashIndex = Math.max(0, Math.min(flashIndex, filtered.length - 1));
    const controls = element('div', 'flash-tools');
    const counter = element('p', 'flash-counter', (flashIndex + 1) + ' of ' + filtered.length);
    counter.id = 'flash-position';
    const jump = element('div', 'jump');
    const label = element('label', '', 'Go to question');
    label.htmlFor = 'jump';
    const select = element('select');
    select.id = 'jump';
    for (let i = 0; i < filtered.length; i++) {
      const option = element('option', '', (i + 1) + ' · #' + filtered[i].id);
      option.value = String(i);
      option.selected = i === flashIndex;
      select.append(option);
    }
    select.addEventListener('change', () => move(Number(select.value)));
    jump.append(label, select);
    controls.append(counter, jump);
    const nav = element('div', 'flash-nav');
    const previous = element('button', 'quiet', '← Previous');
    previous.type = 'button';
    previous.disabled = flashIndex === 0;
    previous.addEventListener('click', () => move(flashIndex - 1));
    const next = element('button', 'quiet', 'Next →');
    next.type = 'button';
    next.disabled = flashIndex === filtered.length - 1;
    next.addEventListener('click', () => move(flashIndex + 1));
    nav.append(previous, next);
    bankArea.append(controls, card(filtered[flashIndex], true), nav);
  }
  function filter() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    filtered = records.filter(item => terms.every(term => item.question.toLowerCase().includes(term)));
    flashIndex = 0;
    flashAnswer = false;
    render();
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
      if (!loaded) {
        const text = await (await post('/vault/file')).text();
        if (current !== generation || document.hidden) return;
        records = validateBank(JSON.parse(text));
        byId = new Map(records.map(item => [item.id, item]));
        loaded = true;
        search.disabled = false;
        showAll.disabled = false;
        modes.list.disabled = false;
        modes.flash.disabled = false;
        message('');
        filter();
      }
    } catch (error) {
      if (current === generation) clear(failure(error.status));
    }
  }
  search.addEventListener('input', filter);
  modes.list.addEventListener('click', () => { mode = 'list'; render(); });
  modes.flash.addEventListener('click', () => { mode = 'flash'; flashAnswer = false; render(); });
  showAll.addEventListener('click', () => {
    if (revealed.size === records.length) revealed.clear();
    else for (const item of records) revealed.add(item.id);
    updateListAnswers();
    announce.textContent = revealed.size === records.length ? 'All answers shown.' : 'All answers hidden.';
  });
  document.getElementById('download-form').addEventListener('submit', event => { if (!allowed || download.disabled) event.preventDefault(); });
  addEventListener('pagehide', () => clear());
  addEventListener('pageshow', () => { if (!document.hidden) refresh(); });
  addEventListener('focus', () => { if (!document.hidden) refresh(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); else refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 15000);
  refresh();
})();`;

const BODY = '<main class="wrap"><header class="vault-header"><div><h1>Private Vault</h1><p class="count">466 questions</p></div><div class="actions"><form id="download-form" method="post" action="/vault/file?download=1"><button id="download" class="primary" type="submit" disabled>Download copy</button></form><a id="manage" class="button-link" href="/vault/access" hidden>Manage access</a></div></header><section class="tools" aria-label="Study views"><div class="search-wrap"><label for="search">Search questions</label><input id="search" class="search-input" type="search" placeholder="Search question text" autocomplete="off" disabled></div><div class="mode-wrap"><span class="control-label">View</span><div class="modes" role="group" aria-label="Question view"><button id="mode-list" type="button" aria-pressed="true" disabled>List</button><button id="mode-flash" type="button" aria-pressed="false" disabled>Flashcards</button></div></div><div class="tools-bottom"><p id="result-count" class="results-count"></p><button id="show-all" class="quiet" type="button" aria-pressed="false" disabled>Show all answers</button></div></section><p id="status" class="status">Opening file…</p><div id="bank"></div><p id="announce" class="sr-only" role="status" aria-live="polite" aria-atomic="true"></p></main>';

async function sha256(text) {
  const result = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(result)));
}

export async function shell(page) {
  if (page !== 'view') throw new Error('Unknown vault page');
  const style = STYLE.replace(/\r\n?/g, '\n');
  const script = SCRIPT.replace(/\r\n?/g, '\n');
  const [styleHash, scriptHash] = await Promise.all([sha256(style), sha256(script)]);
  return {
    html: '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive,nosnippet"><title>Private Vault</title><style>' + style + '</style></head><body>' + BODY + '<script>' + script + '</script></body></html>',
    csp: "default-src 'none'; script-src 'sha256-" + scriptHash + "'; style-src 'sha256-" + styleHash + "'; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"
  };
}
