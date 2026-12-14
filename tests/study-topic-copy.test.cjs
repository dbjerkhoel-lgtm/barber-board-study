'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const boot=require('./helpers/study-app.cjs');
const root=path.resolve(__dirname,'..');
const pages=['index.html','california-barber-exam-practice-test.html','barber-exam-study-guide.html','barber-exam-flashcards.html'];
const read=name=>fs.readFileSync(path.join(root,'site',name),'utf8');
const html=read('index.html');
const footer="506 practice questions in six study topics. The timed exam matches the current written format: 95 questions, 85 scored, 10 unscored, 120 minutes. The board's topic list is not these six names.";
const disclaimer="An independent educational study resource. Not affiliated with, approved by, or endorsed by the California Board of Barbering and Cosmetology or PSI. These are practice questions, NOT actual PSI examination questions. Practice scores don't predict official results. Always check your state's current requirements.";

test('All public pages distinguish study topics and preserve the independence disclaimer',()=>{
 for(const file of pages){
  const text=read(file).replace(/^const QUESTIONS=.*$/m,'');
  assert(text.includes(footer),file);assert(text.includes(disclaimer),file);
  assert(text.includes('Practice answers support independent study; ten review-only questions are never automatically graded.'),file);
  assert(!/six California barber board exam topic areas|across the six California barber board exam topic areas/.test(text),file);
  assert(text.includes('<strong>Shop Habits</strong>'),file);
  assert(text.includes('Shop habits. Not a section of the written exam.'),file);
  assert(!/aria-label="[^"]*Business and State Rules/.test(text),file);
 }
 assert.equal(JSON.parse(read('manifest.webmanifest')).description,'506 practice questions in six study topics.');
 const schemas=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
 assert(schemas.some(s=>s.description?.includes('in six study topics')));
 const guide=read('barber-exam-study-guide.html');
 assert.equal(guide.split('and Shop Habits. Together they contain 506 practice questions.').length-1,2);
});

test('Home and exam setup carry the requested plain-language clarifications',()=>{
 assert(html.includes("These are study topics, not the board's exam sections."));
 assert.equal(html.split('A local barber used this while studying and passed the written exam.').length-1,1);
 const exam=html.slice(html.indexOf('id="exam"'),html.indexOf('id="flash"'));
 const disclosure="The clock and the 85 scored / 10 unscored split match the written exam. These questions are not drawn to the board's topic weights.";
 assert(exam.includes(disclosure));
 assert(exam.indexOf(disclosure)<exam.indexOf('id="mockRunning"'));
});

test('Shop Habits labels preserve the original filter key and all 13 records',()=>{
 const app=boot(html),key='Business and State Rules';
 for(const id of ['qTopic','flashTopic','browseTopic']){
  const option=app.get(id).children.find(el=>el.value===key);
  assert(option);assert.equal(option.textContent,'Shop Habits · 13');
 }
 app.get('practice-topic-business').click();assert.equal(app.get('qTopic').value,key);
 app.get('buildQuiz').click();assert.equal(app.run('session.length'),10);
 assert.equal(app.get('questionTopic').textContent,'Shop Habits');
 assert(app.json('session').every(q=>q.topic===key));
 app.get('flashTopic').value=key;app.run('flashIds=freshFlashIds();fi=0;renderFlash()');
 assert.match(app.get('flashMeta').textContent,/ · Shop Habits$/);assert.equal(app.run('flashIds.length'),13);
 app.get('browseTopic').value=key;app.run('renderBrowse(true)');
 assert.equal(app.get('browseCount').textContent,'13 QUESTIONS');
 assert(app.get('browseItems').children.every(el=>el.textContent.includes(' · Shop Habits')));
 for(const file of pages.slice(1))assert(read(file).includes('topic=Business+and+State+Rules'));
});

test('Timed result labels use Shop Habits without altering topic scoring',()=>{
 const app=boot(html);
 app.run("addHitsResultCta($('mockResults'),[{q:QUESTIONS.find(q=>q.topic==='Business and State Rules'),practice:false,correct:true}])");
 assert(app.get('mockResults').textContent.includes('Shop Habits1 / 1 correct'));
 assert(!app.get('mockResults').textContent.includes('Business and State Rules'));
 assert.equal(app.run("QUESTIONS.filter(q=>q.topic==='Business and State Rules').length"),13);
});
