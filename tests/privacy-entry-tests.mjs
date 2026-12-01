import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const folder = import.meta.dirname;
const outputFolder=path.join(folder,'../build/test-results');fs.mkdirSync(outputFolder,{recursive:true});
const analytics = fs.readFileSync(path.join(folder, '../site/assets/public-analytics.js'), 'utf8');
const entry = fs.readFileSync(path.join(folder, '../site/assets/study-entry.js'), 'utf8');
const origin = 'https://barberboard.handsinthesmoke.com';
const id = 'G-NL9GYFWKLF';
const paths = ['/', '/california-barber-exam-practice-test', '/barber-exam-study-guide', '/barber-exam-flashcards'];
const topics = ['Sanitation and Safety', 'Barbering Theory', 'Haircutting and Styling', 'Shaving and Facial Services', 'Chemical Services', 'Business and State Rules'];
const checks = [];
function group(name, fn) { const evidence = fn(); checks.push({ name, status: 'passed', evidence }); }
function analyticsHarness(url, { referrer = '', preview = false, measurement = id } = {}) {
  const scripts = [], timers = [], listeners = {}, nativePrivacy = [];
  const window = { location: new URL(url, origin), addEventListener(name, fn) { listeners[name] = fn; }, setTimeout(fn) { timers.push(fn); } };
  const move = (value, result) => { nativePrivacy.push(window['ga-disable-' + id]); window.location = new URL(value, window.location.href); return result; };
  window.history = { pushState(_state, _unused, value) { return move(value, 'native-push'); }, replaceState(_state, _unused, value) { return move(value, 'native-replace'); } };
  const document = { referrer, title: 'Public Barber Board page', querySelector(selector) {
    if (selector === 'meta[name="bb-ga4"]') return measurement ? { content: measurement } : null;
    if (selector === 'meta[name="bb-analytics-preview"]') return preview ? { content: 'true' } : null;
    return null;
  }, createElement(tag) { assert.equal(tag, 'script'); return {}; }, head: { appendChild(tag) { scripts.push(tag); } } };
  Object.defineProperty(document, 'cookie', { get() { throw new Error('Analytics must not read cookies'); }, set() { throw new Error('Analytics must not write cookies'); } });
  const context = vm.createContext({ window, document, URL, Date, Boolean, Array });
  vm.runInContext(analytics, context);
  return { window, scripts, timers, listeners, nativePrivacy, context, disabled: () => window['ga-disable-' + id], events: () => Array.from(window.dataLayer || [], args => Array.from(args)), flush() { while (timers.length) timers.shift()(); } };
}
function denied(url, options) {
  const h = analyticsHarness(url, options);
  assert.equal(h.scripts.length, 0, url);
  assert.equal(h.events().length, 0, url);
  return h;
}
function entryHarness(url, { preview = false, activePractice = false, activeExam = false, rejectNav = false, loading = false } = {}) {
  const clicks = [], changes = [], listeners = {}, fieldReads = [];
  let active = activeExam ? 'exam' : activePractice ? 'quiz' : 'home';
  const sections = Object.fromEntries(['home', 'quiz', 'exam', 'flash', 'browse'].map(name => [name, { classList: { contains(value) { return value === 'active' && active === name; } } }]));
  const fields = Object.fromEntries(['qTopic', 'flashTopic', 'browseTopic'].map(name => [name, { value: 'all', options: ['all', ...topics].map(value => ({ value })), dispatchEvent(event) { changes.push({ field: name, type: event.type, value: this.value }); } }]));
  const document = { readyState: loading ? 'loading' : 'complete', addEventListener(name, fn) { listeners[name] = fn; }, querySelector(selector) {
    if (selector === 'meta[name="bb-analytics-preview"]') return preview ? { content: 'true' } : null;
    const match = selector.match(/^button\[data-tab="(quiz|exam|flash|browse)"\]$/);
    return match ? { click() { clicks.push(match[1]); if (!rejectNav) active = match[1]; } } : null;
  }, getElementById(name) {
    fieldReads.push(name);
    if (name === 'quizRunning') return { hidden: !activePractice };
    if (name === 'mockRunning') return { hidden: !activeExam };
    return fields[name] || sections[name] || null;
  } };
  class Event { constructor(type, options) { this.type = type; this.bubbles = options?.bubbles; } }
  vm.runInNewContext(entry, { window: { location: new URL(url, origin) }, document, URL, Array, Event });
  return { clicks, changes, listeners, fields, fieldReads, active: () => active };
}

try {
  group('Exactly one direct async tag and one manual public page view, with advertising disabled', () => {
    for (const pathname of paths) {
      const h = analyticsHarness(origin + pathname);
      assert.equal(h.scripts.length, 1);
      assert.equal(h.scripts[0].src, 'https://www.googletagmanager.com/gtag/js?id=' + id);
      assert.equal(h.scripts[0].async, true);
      assert.equal(h.scripts[0].referrerPolicy, 'no-referrer');
      assert.equal(h.events().filter(args => args[0] === 'event' && args[1] === 'page_view').length, 1);
      const config = h.events().find(args => args[0] === 'config')[2];
      assert.equal(config.send_page_view, false);
      assert.equal(config.allow_google_signals, false);
      assert.equal(config.allow_ad_personalization_signals, false);
    }
    assert.doesNotMatch(analytics, /GTM-[A-Z0-9]+|\/gtm\.js/);
    const duplicate = analyticsHarness(origin + '/');
    vm.runInContext(analytics, duplicate.context);
    assert.equal(duplicate.scripts.length, 1);
    assert.equal(duplicate.disabled(), false);
    return { routes: paths.length, duplicateLoadSafe: true, externalRequestsMadeByHarness: 0 };
  });
  group('Known public aliases normalize; safe entry and marketing query values never enter payloads', () => {
    const accepted = ['/index.html', ...paths.slice(1).flatMap(p => [p + '/', p + '/index.html', p + '.html']),
      '/?study=quiz', '/?study=exam', '/?study=flash', '/?study=browse',
      '/?utm_source=search&utm_medium=cpc&utm_campaign=barber_exam&utm_content=hero&utm_term=barber%20exam',
      ...topics.map(topic => '/?study=quiz&topic=' + encodeURIComponent(topic))];
    for (const pathname of accepted) {
      const h = analyticsHarness(origin + pathname);
      assert.equal(h.scripts.length, 1, pathname);
      assert.equal(h.disabled(), false, pathname);
      const events = JSON.stringify(h.events());
      assert.doesNotMatch(events, /\?|#|utm_|study=|topic=|barber_exam/);
      for (const topic of topics) assert(!events.includes(topic));
    }
    return { cases: accepted.length };
  });
  group('Private, unknown, token, duplicate, hash and unapproved query documents never load Google', () => {
    const rejected = ['/vault', '/vault/', '/vault/access', '/vault/file', '/vaulted', '/admin', '/owner', '/api/orders', '/unknown', '/%76ault',
      '/?token=synthetic', '/?email=synthetic', '/?search=synthetic', '/?progress=synthetic', '/?question=18', '/?id=synthetic',
      '/?study=quiz&token=synthetic', '/?study=quiz&study=flash', '/?utm_source=a&utm_source=b', '/?study=other', '/?topic=unknown',
      '/?utm_source=person%40example.invalid', '/?utm_term=', '/#private', '/#main', '/barber-exam-study-guide#topic'];
    for (const pathname of rejected) denied(origin + pathname);
    return { cases: rejected.length, GoogleLoaders: 0, queuedEvents: 0 };
  });
  group('Only canonical production origin or explicit loopback fixture can load the tag', () => {
    for (const host of ['https://barber-board-study.pages.dev', 'https://synthetic.barber-board-study.pages.dev', 'https://barberboard.handsinthesmoke.com.example.invalid', 'http://barberboard.handsinthesmoke.com', 'http://localhost:8838', 'http://127.0.0.1:8838']) denied(host + '/');
    denied('https://preview.example.invalid/', { preview: true });
    for (const host of ['http://localhost:8838', 'http://127.0.0.1:8838']) {
      const h = analyticsHarness(host + '/', { preview: true });
      assert.equal(h.scripts.length, 1);
      assert.equal(h.events().find(args => args[0] === 'config')[2].page_location, host + '/');
    }
    denied(origin + '/', { measurement: '' });
    denied(origin + '/', { measurement: 'not-a-measurement-id' });
    return { rejectedOrigins: 7, explicitLoopbackCases: 2, invalidConfigurationCases: 2 };
  });
  group('Private referrers block; public and external referrers are query-free', () => {
    const blockedReferrers = [origin + '/vault', origin + '/vault/access', origin + '/?token=synthetic', origin + '/unknown', origin + '/#private',
      'https://external.example.invalid/vault/file?token=synthetic', 'https://external.example.invalid/?email=synthetic',
      'https://external.example.invalid/family', 'https://external.example.invalid/family/documents',
      'https://external.example.invalid/payment-status?attempt=synthetic', 'https://external.example.invalid/login',
      'https://external.example.invalid/login/callback', 'https://external.example.invalid/signin',
      'https://external.example.invalid/logout', 'https://external.example.invalid/public#token=synthetic',
      'https://external.example.invalid/public#section'];
    for (const referrer of blockedReferrers) denied(origin + '/', { referrer });
    for (const referrer of [origin + '/barber-exam-study-guide?utm_source=search', 'https://www.google.com/search?q=synthetic-private-search']) {
      const h = analyticsHarness(origin + '/', { referrer });
      assert.equal(h.scripts.length, 1);
      assert.doesNotMatch(JSON.stringify(h.events()), /\?|utm_|q=|synthetic-private/);
    }
    return { blockedReferrers: blockedReferrers.length, sanitizedReferrers: 2 };
  });
  group('History privacy gate is synchronous and sticky; native results and deduplication stay intact', () => {
    const h = analyticsHarness(origin + '/');
    assert.equal(h.window.history.pushState({}, '', paths[1]), 'native-push');
    h.flush();
    assert.equal(h.events().filter(args => args[0] === 'event').length, 2);
    h.window.history.replaceState({}, '', paths[1] + '?utm_source=search'); h.flush();
    assert.equal(h.events().filter(args => args[0] === 'event').length, 2);
    assert.equal(h.window.history.pushState({}, '', '/vault?token=synthetic'), 'native-push');
    assert.equal(h.nativePrivacy.at(-1), true);
    assert.equal(h.disabled(), true); h.flush();
    const before = h.events().length;
    h.window.history.replaceState({}, '', '/'); h.flush();
    assert.equal(h.disabled(), true);
    assert.equal(h.events().length, before);
    const back = analyticsHarness(origin + '/');
    back.window.location = new URL('/vault/access', origin); back.listeners.popstate();
    assert.equal(back.disabled(), true);
    const hash = analyticsHarness(origin + '/');
    hash.window.location = new URL('/#private', origin); hash.listeners.hashchange();
    assert.equal(hash.disabled(), true);
    return { synchronousBeforeNative: true, sticky: true, duplicateCanonicalPageViewSuppressed: true };
  });
  group('Entry adapter uses only existing navigation and selectors for four modes and six approved topics', () => {
    for (const study of ['quiz', 'exam', 'flash', 'browse']) {
      const h = entryHarness('/?study=' + study);
      assert.deepEqual(h.clicks, [study]);
      assert.equal(h.changes.length, 0);
    }
    for (const study of ['quiz', 'flash', 'browse']) for (const topic of topics) {
      const h = entryHarness('/?study=' + study + '&topic=' + encodeURIComponent(topic));
      assert.deepEqual(h.clicks, [study]);
      assert.equal(h.fields[{ quiz: 'qTopic', flash: 'flashTopic', browse: 'browseTopic' }[study]].value, topic);
      assert.deepEqual(h.changes.map(change => change.type), ['input', 'change']);
      assert(!h.fieldReads.includes('qCount'));
    }
    return { modeCases: 4, topicCases: 18, quizOrExamStartCalls: 0 };
  });
  group('Entry adapter refuses private, malformed and unsupported entry URLs', () => {
    for (const url of ['/vault?study=quiz', '/?study=unknown', '/?study=flash&token=synthetic', '/?study=quiz&study=flash', '/?topic=unknown&study=quiz', '/?study=exam&topic=' + encodeURIComponent(topics[0]), '/?study=quiz#private', paths[1] + '?study=quiz', '/?utm_source=person%40example.invalid&study=quiz', '/', '/?utm_source=search']) {
      const h = entryHarness(url); assert.equal(h.clicks.length, 0, url); assert.equal(h.changes.length, 0, url);
    }
    assert.equal(entryHarness('https://barber-board-study.pages.dev/?study=quiz').clicks.length, 0);
    assert.deepEqual(entryHarness('http://127.0.0.1:8838/?study=flash', { preview: true }).clicks, ['flash']);
    return { rejectedCases: 12, explicitLocalFixtureCase: 1 };
  });
  group('Active attempts and legacy navigation refusals cannot be bypassed by landing entry', () => {
    for (const study of ['quiz', 'exam', 'flash', 'browse']) {
      const h = entryHarness('/?study=' + study, { activePractice: true }); assert.equal(h.clicks.length, 0); assert.equal(h.changes.length, 0);
    }
    for (const study of ['quiz', 'flash', 'browse']) {
      const h = entryHarness('/?study=' + study, { activeExam: true }); assert.equal(h.clicks.length, 0);
    }
    const sameExam = entryHarness('/?study=exam', { activeExam: true }); assert.deepEqual(sameExam.clicks, ['exam']); assert.equal(sameExam.changes.length, 0);
    const refused = entryHarness('/?study=quiz&topic=' + encodeURIComponent(topics[0]), { rejectNav: true });
    assert.equal(refused.changes.length, 0);
    const deferred = entryHarness('/?study=flash', { loading: true });
    assert.equal(deferred.clicks.length, 0); deferred.listeners.DOMContentLoaded(); assert.deepEqual(deferred.clicks, ['flash']);
    return { activePracticeCases: 4, activeExamCases: 4, legacyRefusal: true, waitsForDomReady: true };
  });
  const report = { status: 'passed', createdAt: new Date().toISOString(), groups: checks.length, checks, basis: 'Local Node VM with mocked DOM and script insertion; no Google network request, no real analytics collection and no application/deployment mutation', hashes: { analytics: crypto.createHash('sha256').update(analytics).digest('hex'), entry: crypto.createHash('sha256').update(entry).digest('hex') }, limitations: ['Real tag collection and Google account state require parent live/browser verification.', 'The production artifact must not contain the loopback preview opt-in meta.', 'Legacy quiz, exam, bank and private vault regression checks remain separate.'] };
  fs.writeFileSync(path.join(outputFolder, 'privacy-entry-tests.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ status: report.status, groups: report.groups, hashes: report.hashes, networkRequests: 0 }));
} catch (error) {
  fs.writeFileSync(path.join(outputFolder, 'privacy-entry-tests.json'), JSON.stringify({ status: 'failed', checks, failure: String(error.stack || error) }, null, 2) + '\n');
  throw error;
}
