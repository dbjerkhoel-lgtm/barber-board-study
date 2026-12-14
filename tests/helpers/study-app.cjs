'use strict';
// Reuse the established VM/fake-DOM harness without private banks or fixtures.
// This checks application state transitions; browser layout and native input
// remain separate acceptance checks.
const vm=require('node:vm');
class Element {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase(); this.children = []; this.style = {}; this.dataset = {};
    this.hidden = false; this.value = ''; this.checked = false; this.disabled = false;
    this._text = ''; this.classes = new Set(); this.attributes = {}; this.listeners = {};
    this.classList = {
      add: (...xs) => xs.forEach(x => this.classes.add(x)),
      remove: (...xs) => xs.forEach(x => this.classes.delete(x)),
      contains: x => this.classes.has(x),
      toggle: (x, force) => { const add = force === undefined ? !this.classes.has(x) : force;
        if (add) this.classes.add(x); else this.classes.delete(x); return add; }
    };
  }
  set className(v) { this.classes = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this.classes].join(' '); }
  set textContent(v) { this._text = String(v ?? ''); this.children = []; }
  get textContent() { return this._text + this.children.map(c => c.textContent || '').join(''); }
  set innerHTML(v) { this._html = String(v); this.textContent = String(v).replace(/<[^>]*>/g, ''); }
  get innerHTML() { return this._html || ''; }
  appendChild(c) { c.parentNode = this; this.children.push(c); return c; }
  append(...cs) { cs.forEach(c => this.appendChild(c)); }
  replaceChildren(...cs) { this.children = []; this._text = ''; this.append(...cs); }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(c => c !== this); }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
    if (k === 'class') this.className = v;
    else if (k.startsWith('data-')) this.dataset[k.slice(5).replace(/-([a-z])/g, (_, x) => x.toUpperCase())] = String(v);
    else this[k] = String(v);
  }
  getAttribute(k) { return this.attributes[k] ?? this[k] ?? null; }
  removeAttribute(k) { delete this.attributes[k]; if (k === 'disabled') this.disabled = false; }
  addEventListener(k, fn) { (this.listeners[k] ||= []).push(fn); }
  matches(selector) {
    if (selector.startsWith('#')) return this.id === selector.slice(1);
    if (selector.startsWith('.')) return this.classList.contains(selector.slice(1));
    const attr = selector.match(/^\[([^=\]]+)(?:=["']?([^"'\]]+)["']?)?\]$/);
    if (attr) return this.getAttribute(attr[1]) !== null && (!attr[2] || this.getAttribute(attr[1]) === attr[2]);
    return this.tagName.toLowerCase() === selector.toLowerCase();
  }
  querySelectorAll(selector) { return this.children.flatMap(c => [...(c.matches?.(selector) ? [c] : []), ...(c.querySelectorAll?.(selector) || [])]); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  closest(selector) { return this.matches(selector) ? this : this.parentNode?.closest(selector) || null; }
  focus() {}
  click() {
    if (this.disabled) return;
    const event = {target: this, currentTarget: this, preventDefault() {}};
    this.onclick?.(event); for (const fn of this.listeners.click || []) fn(event);
    this.onDownload?.(this);
  }
}
function boot(html, script, options = {}) {
  const store = options.store || new Map(), elements = new Map(), markup = [], downloads = [], blobs = new Map();
  let now = options.now ?? Date.UTC(2026, 10, 13, 19, 0), seed = options.seed ?? 123456, confirmValue = true;
  let timerId = 0; const intervals = new Map(), documentListeners = {};
  for (const m of html.matchAll(/<([a-z][a-z0-9-]*)\b([^>]*)>/gi)) {
    const el = new Element(m[1]);
    for (const a of m[2].matchAll(/([:\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g)) {
      const name = a[1], value = a[2] ?? a[3] ?? a[4] ?? '';
      if (name === 'hidden') el.hidden = true;
      else if (name === 'disabled') el.disabled = true;
      else if (name === 'checked') el.checked = true;
      else el.setAttribute(name, value);
    }
    if (el.id) elements.set(el.id, el);
    markup.push(el);
  }
  const body = new Element('body');
  const doc = {
    body, activeElement: body,
    getElementById(id) { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); },
    createElement(tag) {
      const el = new Element(tag);
      el.onDownload = a => { if (a.download && blobs.has(a.href)) downloads.push({name:a.download, blob:blobs.get(a.href)}); };
      return el;
    },
    createElementNS(ns, tag) { return this.createElement(tag); },
    querySelectorAll(selector) { return markup.filter(el => el.matches(selector)); },
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; },
    addEventListener(name, fn) { (documentListeners[name] ||= []).push(fn); }
  };
  for (const id of ['qTopic','flashTopic','browseTopic','flashFilter']) doc.getElementById(id).value = 'all';
  doc.getElementById('qCount').value = '10';
  for (const id of ['quizRunning','quizResults','mockRunning','mockResults','restorePreview','startFreshConfirm','domainMigration']) doc.getElementById(id).hidden = true;
  doc.getElementById('quizStart').hidden = false;
  const storage = {
    getItem(k) { if (options.blockedStorage) throw Error('Storage disabled'); return store.get(k) ?? null; },
    setItem(k,v) { if (options.blockedStorage) throw Error('Storage disabled'); store.set(k,String(v)); },
    removeItem(k) { if (options.blockedStorage) throw Error('Storage disabled'); store.delete(k); }
  };
  class TestDate extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
    static now() { return now; }
  }
  class TestURL extends URL {
    static createObjectURL(blob) { const key = 'blob:vm-' + (blobs.size + 1); blobs.set(key,blob); return key; }
    static revokeObjectURL() {}
  }
  const testMath = Object.create(Math);
  testMath.random = () => { seed = (Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296; };
  const context = vm.createContext({
    document:doc, localStorage:storage,
    window:{scrollTo(){},addEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),localStorage:storage},
    navigator:{}, location:{hostname: options.hostname || 'barberboard.handsinthesmoke.com'},
    setTimeout:()=>++timerId,clearTimeout(){},
    setInterval(fn){const id=++timerId;intervals.set(id,fn);return id;},clearInterval(id){intervals.delete(id);},
    confirm:()=>confirmValue, alert(){}, Blob,URL:TestURL,Date:TestDate,Math:testMath,console
  });
  vm.runInContext(script,context,{filename:'app-under-test.js'});
  return {
    run:code=>vm.runInContext(code,context), get:id=>doc.getElementById(id), store,downloads,
    json:code=>JSON.parse(vm.runInContext('JSON.stringify('+code+')',context)),
    setConfirm:v=>{confirmValue=v;}, resetSeed:v=>{seed=v;}, advance:ms=>{now+=ms;},
    tick:()=>{for(const fn of [...intervals.values()])fn();}, now:()=>now,
    key:key=>{for(const fn of documentListeners.keydown||[])fn({key,preventDefault(){}});}
  };
}

module.exports = function bootStudyApp(html, options) {
  const script=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(m=>! /\bsrc\s*=|application\/(?:ld\+)?json/i.test(m[1]))
    .map(m=>m[2]).join('\n');
  return boot(html,script,options);
};
