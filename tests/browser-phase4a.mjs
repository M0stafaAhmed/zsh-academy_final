import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const files={'/':'index.html','/academy.js':'academy.js','/style.css':'style.css','/favicon.svg':'favicon.svg'};
const types={'/':'text/html','/academy.js':'application/javascript','/style.css':'text/css','/favicon.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(!files[p]){res.writeHead(404);res.end();return;}try{const bytes=await readFile(new URL('../dist/'+files[p],import.meta.url));res.writeHead(200,{'Content-Type':types[p]});res.end(bytes);}catch{res.writeHead(500);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:720},reducedMotion:'reduce'}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const old=JSON.stringify({version:2,completedLevels:[0],quizScores:{0:{score:3,total:4,passed:true}},bestPasses:{0:{score:4,total:4,passed:true}},certName:'QA migration',completedAt:null});
 const learning=JSON.stringify({version:1,completed:['terminal-basics'],practiced:['terminal-basics'],lastTopic:'terminal-basics',recent:{}});
 await page.addInitScript(({old,learning})=>{if(!localStorage.getItem('qa-seeded')){localStorage.setItem('zsh-academy-state-v2',old);localStorage.setItem('zsh-academy-learning-v1',learning);localStorage.setItem('qa-seeded','1');}},{old,learning});
 await page.goto('http://127.0.0.1:'+server.address().port+'/#assessments');
 await page.locator('.assessment-card').first().waitFor();
 const get=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('zsh-academy-state-v3')));
 let record=await get();assert.equal(record.attempts.length,0);assert.deepEqual(record.completedLevels,[0]);assert.equal(record.historicalScores.best[0].score,4);
 async function start(){await page.locator('.assessment-card').first().locator('button').click();await page.locator('.quiz-option').first().waitFor();}
 await start();await page.locator('.quiz-option').first().click();await page.locator('.quiz-close').click();assert.equal((await get()).attempts.length,0);
 // Closing a quiz renders home, so return to the assessments destination.
 await page.evaluate(()=>{location.hash='#home';});await page.locator('.topic-card').first().waitFor();
 await page.evaluate(()=>{location.hash='#assessments';});await page.locator('.assessment-card').first().waitFor();
 await start();const expected=[];
 for(let i=0;i<4;i++){
  const observed=await page.evaluate(()=>{const q=quizState.questions[quizState.current],idx=quizState.current%2===0?q.ans:(q.ans+1)%4;return {idx,questionId:q.id,option:q.optionOrder[idx]};});
  expected.push({questionId:observed.questionId,option:observed.option});
  await page.locator('.quiz-option').nth(observed.idx).click();await page.locator('#btn-quiz-next').click();
 }
 await page.locator('.quiz-result-score').waitFor();assert.equal(await page.locator('.quiz-result-score').textContent(),'2/4');
 record=await get();assert.equal(record.attempts.length,1);assert.deepEqual(record.attempts[0].answers,expected);assert.equal(record.attempts[0].score,2);assert.equal(record.attempts[0].passed,false);
 await page.evaluate(()=>showQuizResults());assert.equal((await get()).attempts.length,1);
 await page.reload();await page.locator('.assessment-card').first().waitFor();
 assert.deepEqual(await get(),record);assert.equal(await page.evaluate(()=>STATE.bestPasses[0].score),4);
 assert.equal(await page.evaluate(()=>STATE.quizScores[0].score),2);assert.ok(await page.evaluate(()=>LEARNING.completed.includes('terminal-basics')));
 assert.equal(await page.evaluate(()=>localStorage.getItem('zsh-academy-state-v2')),old);assert.deepEqual(errors,[]);
 console.log('PASS real Chromium Phase 4A: migrated learner, abandoned attempt excluded, four real UI responses canonicalized, failed retake preserved previous pass, duplicate submission prevented, reload and original v2 record intact');
}finally{await browser.close();server.close();}
