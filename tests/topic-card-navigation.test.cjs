'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const boot=require('./helpers/study-app.cjs');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'site/index.html'),'utf8');
const cards=[['safety','Sanitation and Safety',130],['theory','Barbering Theory',105],['cutting','Haircutting and Styling',83],['shaving','Shaving and Facial Services',92],['chemical','Chemical Services',83],['business','Business and State Rules',13]];

test('All six cards use native full-surface buttons with accessible names',()=>{
 const buttons=[...html.matchAll(/<button\b[^>]*\bdata-practice-topic="([^"]+)"[^>]*><\/button>/g)];
 assert.equal(buttons.length,6);
 for(const [visual,topic] of cards){
  const button=buttons.find(b=>b[1]===topic)?.[0];assert(button,topic);
  const label=topic==='Business and State Rules'?'Shop Habits':topic;
  assert(button.includes('type="button"'));assert(button.includes('id="practice-topic-'+visual+'"'));assert(button.includes('aria-label="Practice '+label+'"'));
 }
});

test('Each card opens its topic in Practice setup without starting or scoring',()=>{
 const app=boot(html),initialState=app.json('state');
 for(const [visual,topic] of cards){
  app.run("show('home')");app.get('onlyMissed').checked=true;
  app.get('practice-topic-'+visual).click();
  assert(app.get('quiz').classList.contains('active'),topic);
  assert.equal(app.get('qTopic').value,topic);
  assert.equal(app.get('quizStart').hidden,false);
  assert.equal(app.get('quizRunning').hidden,true);
  assert.equal(app.get('quizResults').hidden,true);
  assert.equal(app.get('onlyMissed').checked,false);
  assert.equal(app.run('mock'),null);
  assert.equal(app.get('qCount').value,'10');
  assert.match(app.get('timeEstimate').textContent,/questions/);
  assert.deepEqual(app.json('state'),initialState);
 }
});

test('Actual question assignments match all six card and picker counts',()=>{
 const app=boot(html),questions=app.json('QUESTIONS'),topics=app.json('STUDY_TOPICS');
 assert.equal(questions.length,506);assert.equal(new Set(questions.map(q=>q.id)).size,506);
 assert.equal(questions.filter(q=>!q.correct).length,10);
 assert.deepEqual(topics,cards.map(([,name,count])=>({name,count})));
 for(const [,topic,count] of cards)assert.equal(questions.filter(q=>q.topic===topic).length,count,topic);
});

test('Cards preserve an active practice attempt and its chosen topic',()=>{
 const app=boot(html);app.get('qTopic').value='Barbering Theory';app.get('buildQuiz').click();
 app.run('answerQuiz(session[0].correct)');
 const before=app.json('({session:session.map(q=>q.id),pos,results,state,topic:$("qTopic").value})');
 app.get('practice-topic-chemical').click();
 assert.deepEqual(app.json('({session:session.map(q=>q.id),pos,results,state,topic:$("qTopic").value})'),before);
 assert(app.get('quiz').classList.contains('active'));assert.equal(app.get('quizRunning').hidden,false);
});

test('Cards preserve the running timed exam, its deadline and current position',()=>{
 const app=boot(html);app.get('mockStart').click();
 const before=app.json('mock');assert(before);
 const topic=app.get('qTopic').value;
 app.get('practice-topic-business').click();
 assert.deepEqual(app.json('mock'),before);assert.equal(app.get('qTopic').value,topic);
 assert(app.get('exam').classList.contains('active'));assert.equal(app.get('mockRunning').hidden,false);
});

test('Opening a topic after results returns to setup; unknown topics do nothing',()=>{
 const app=boot(html);
 app.get('quizResults').hidden=false;app.get('quizStart').hidden=true;
 app.get('practice-topic-cutting').click();
 assert.equal(app.get('quizResults').hidden,true);assert.equal(app.get('quizStart').hidden,false);
 app.run("show('home')");app.run("openTopicPractice('Unknown topic')");
 assert(app.get('home').classList.contains('active'));assert.equal(app.get('qTopic').value,'Haircutting and Styling');
});
