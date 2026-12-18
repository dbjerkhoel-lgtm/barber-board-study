'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const boot=require('./helpers/study-app.cjs');
const html=fs.readFileSync(path.join(__dirname,'../site/index.html'),'utf8');
const copy='Barber Board is free to study with. If it helped you get ready, a Google review helps other barber students find it.';
function checkComponent(area){
 const blocks=area.querySelectorAll('.review-request');assert.equal(blocks.length,1);
 const block=blocks[0],at=area.children.indexOf(block);assert.equal(area.children[at-1].className,'muted');
 assert.equal(block.children[0].textContent,copy);
 const link=block.querySelector('a');assert.equal(link.textContent,'Leave a Google review');
 assert.equal(link.href,'https://g.page/r/CVel_8MwAo9JEAE/review');assert.equal(link.target,'_blank');assert.equal(link.rel,'noopener noreferrer');
 return link;
}
test('Quick practice creates one review request only after completion, directly after its summary',()=>{
 const app=boot(html);assert.equal(app.get('quizResults').children.length,0);assert.equal(app.get('mockResults').children.length,0);
 app.get('buildQuiz').click();assert.equal(app.get('quizRunning').hidden,false);assert.equal(app.get('quizResults').children.length,0);
 for(let i=0;i<10;i++){app.run('answerQuiz(session[pos].correct)');app.get('nextQuiz').click();}
 assert.equal(app.get('quizResults').hidden,false);checkComponent(app.get('quizResults'));
 assert.equal(app.json('state').total,10);assert.equal(app.json('state').correct,10);
 app.get('buildQuiz').click();assert.equal(app.get('quizResults').hidden,true);
});
test('Timed exams add the request after confirmed submission, never while running or when cancelled',()=>{
 const app=boot(html);app.get('mockStart').click();assert.equal(app.get('mockResults').children.length,0);
 const attempt=app.json('mock');assert.equal(attempt.ids.length,95);assert.equal(attempt.unscored.length,10);
 app.setConfirm(false);app.get('mockSubmit').click();assert.deepEqual(app.json('mock'),attempt);assert.equal(app.get('mockResults').children.length,0);
 app.setConfirm(true);app.get('mockSubmit').click();assert.equal(app.run('mock'),null);assert.equal(app.get('mockResults').hidden,false);checkComponent(app.get('mockResults'));
 assert.equal(app.json('state.history')[0].total,85);
 app.get('mockStart').click();assert.equal(app.get('mockResults').hidden,true);
});
test('The existing analytics gate controls review_click, with only page_path in its payload',()=>{
 for(const enabled of [true,false]){
  const app=boot(html);app.run("document.querySelector=()=>({content:'G-NL9GYFWKLF'});const reviewEvents=[];window.gtag=(...args)=>reviewEvents.push(args);location.pathname='/';window['ga-disable-G-NL9GYFWKLF']="+!enabled+";addReviewRequest($('quizResults'))");
  app.get('quizResults').querySelector('a').click();
  assert.deepEqual(app.json('reviewEvents'),enabled?[['event','review_click',{page_path:'/'}]]:[]);
 }
 const app=boot(html);app.run("addReviewRequest($('quizResults'))");assert.doesNotThrow(()=>app.get('quizResults').querySelector('a').click());
});
