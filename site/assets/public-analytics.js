(function () {
  'use strict';
  var idNode = document.querySelector('meta[name="bb-ga4"]');
  var id = idNode && idNode.content;
  if (!/^G-[A-Z0-9]+$/.test(id || '')) return;
  var disableKey = 'ga-disable-' + id;
  if (window.__bbPublicAnalyticsInstalled) return;
  window[disableKey] = true;
  window.__bbPublicAnalyticsInstalled = true;

  var canonicalOrigin = 'https://barberboard.handsinthesmoke.com';
  var previewNode = document.querySelector('meta[name="bb-analytics-preview"]');
  var preview = previewNode && previewNode.content === 'true' &&
    /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) && /^https?:$/.test(window.location.protocol);
  var origin = preview ? window.location.origin : canonicalOrigin;
  if (window.location.origin !== origin) return;
  var publicPaths = ['/', '/california-barber-exam-practice-test', '/barber-exam-study-guide', '/barber-exam-flashcards'];
  var studies = ['quiz', 'exam', 'flash', 'browse'];
  var topics = ['Sanitation and Safety', 'Barbering Theory', 'Haircutting and Styling', 'Shaving and Facial Services', 'Chemical Services', 'Business and State Rules'];
  var marketing = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var blocked = false, started = false, lastPage = '', lastReferrer = '';

  function pathname(value) {
    var path = value.replace(/\/index\.html$/, '/');
    if (path !== '/') path = path.replace(/\/+$/, '');
    if (/\.html$/.test(path)) path = path.slice(0, -5);
    return path || '/';
  }
  function safeQuery(url) {
    var seen = [];
    for (var pair of url.searchParams.entries()) {
      if (seen.indexOf(pair[0]) !== -1) return false;
      seen.push(pair[0]);
      if (marketing.indexOf(pair[0]) !== -1 && /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,119}$/.test(pair[1])) continue;
      if (pair[0] === 'study' && studies.indexOf(pair[1]) !== -1) continue;
      if (pair[0] === 'topic' && topics.indexOf(pair[1]) !== -1) continue;
      return false;
    }
    return true;
  }
  function privateExternalReferrer(url) {
    if (url.hash || /^\/(vault|admin|owner|api|private|family|payment-status|login|signin|logout|signin-with-chatgpt)(\/|$)/i.test(url.pathname)) return true;
    return Array.from(url.searchParams.keys()).some(function (key) {
      return /(^|[_-])(token|email|code|auth|secret|session|password|invite|authorization|access[_-]?key)([_-]|$)/i.test(key);
    });
  }
  function publicUrl(value, referrer) {
    if (!value) return null;
    try {
      var url = new URL(value, window.location.href);
      if (!/^https?:$/.test(url.protocol)) return null;
      var ownOrigin = url.origin === origin || url.origin === canonicalOrigin;
      if (!ownOrigin) return referrer && !privateExternalReferrer(url) ? url.origin : null;
      var path = pathname(url.pathname);
      if (url.hash || publicPaths.indexOf(path) === -1 || !safeQuery(url)) return null;
      return origin + path;
    } catch (_) { return null; }
  }
  function gate(next) {
    var page = publicUrl(next || window.location.href, false);
    var referrer = document.referrer ? publicUrl(document.referrer, true) : '';
    blocked = blocked || !page || Boolean(document.referrer && !referrer);
    window[disableKey] = Boolean(blocked);
    return blocked ? null : { page: page, referrer: lastReferrer || referrer || '' };
  }
  function update() {
    var safe = gate();
    if (!safe || safe.page === lastPage) return;
    if (!started) {
      started = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: safe.page, page_referrer: safe.referrer });
      var tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      tag.referrerPolicy = 'no-referrer';
      document.head.appendChild(tag);
    }
    window.gtag('set', { page_location: safe.page, page_referrer: safe.referrer });
    window.gtag('event', 'page_view', { page_location: safe.page, page_referrer: safe.referrer, page_title: document.title });
    lastPage = safe.page;
    lastReferrer = safe.page;
  }
  ['pushState', 'replaceState'].forEach(function (method) {
    var original = window.history[method];
    window.history[method] = function () {
      if (arguments.length > 2 && arguments[2] != null) gate(arguments[2]);
      var result = original.apply(this, arguments);
      window.setTimeout(update, 0);
      return result;
    };
  });
  window.addEventListener('popstate', update, true);
  window.addEventListener('hashchange', update, true);
  update();
}());
