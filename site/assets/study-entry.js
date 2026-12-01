(function () {
  'use strict';
  var canonicalOrigin = 'https://barberboard.handsinthesmoke.com';
  var previewNode = document.querySelector('meta[name="bb-analytics-preview"]');
  var preview = previewNode && previewNode.content === 'true' &&
    /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) && /^https?:$/.test(window.location.protocol);
  if (window.location.origin !== canonicalOrigin && !preview) return;
  var url = new URL(window.location.href);
  if (!/^\/(?:index\.html)?$/.test(url.pathname) || url.hash) return;
  var studies = ['quiz', 'exam', 'flash', 'browse'];
  var topics = ['Sanitation and Safety', 'Barbering Theory', 'Haircutting and Styling', 'Shaving and Facial Services', 'Chemical Services', 'Business and State Rules'];
  var marketing = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var seen = [];
  for (var pair of url.searchParams.entries()) {
    if (seen.indexOf(pair[0]) !== -1) return;
    seen.push(pair[0]);
    if (marketing.indexOf(pair[0]) !== -1 && /^[A-Za-z0-9][A-Za-z0-9 ._-]{0,119}$/.test(pair[1])) continue;
    if (pair[0] === 'study' && studies.indexOf(pair[1]) !== -1) continue;
    if (pair[0] === 'topic' && topics.indexOf(pair[1]) !== -1) continue;
    return;
  }
  var study = url.searchParams.get('study');
  var topic = url.searchParams.get('topic');
  if (studies.indexOf(study) === -1 || (study === 'exam' && topic)) return;

  function enter() {
    var quizRunning = document.getElementById('quizRunning');
    var mockRunning = document.getElementById('mockRunning');
    if (quizRunning && !quizRunning.hidden) return;
    if (mockRunning && !mockRunning.hidden && study !== 'exam') return;
    var button = document.querySelector('button[data-tab="' + study + '"]');
    var section = document.getElementById(study);
    if (!button || !section) return;
    button.click();
    if (!section.classList.contains('active') || !topic) return;
    if (quizRunning && !quizRunning.hidden) return;
    if (mockRunning && !mockRunning.hidden) return;
    var field = document.getElementById({ quiz: 'qTopic', flash: 'flashTopic', browse: 'browseTopic' }[study]);
    if (!field || !Array.from(field.options).some(function (option) { return option.value === topic; })) return;
    field.value = topic;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enter, { once: true });
  else enter();
}());
