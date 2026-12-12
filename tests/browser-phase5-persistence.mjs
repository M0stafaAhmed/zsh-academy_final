import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium,firefox} from 'playwright';
const assets={'/':['index.html','text/html'],'/academy.js':['academy.js','application/javascript'],'/style.css':['style.css','text/css'],'/favicon.svg':['favicon.svg','image/svg+xml']};
const server=createServer(async(req,res)=>{const a=assets[new URL(req.url,'http://localhost').pathname];if(!a){res.writeHead(404);res.end();return}try{const b=await readFile(new URL('../dist/'+a[0],import.meta.url));res.writeHead(200,{'Content-Type':a[1]});res.end(b)}catch{res.writeHead(500);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;

const evidence=[];
const snapshot=page=>page.evaluate(()=>({learning:JSON.parse(localStorage.getItem('zsh-academy-learning-v1')),progress:JSON.parse(localStorage.getItem('zsh-academy-state-v3'))}));
async function lesson(page,id){await page.goto(url+'/#topic/'+id);await page.locator('#finish-lesson').waitFor();await page.waitForFunction(id=>LEARNING.lastTopic===id,id);}
async function finish(page){await page.locator('#finish-lesson').click();await page.locator('#lesson-status').getByText('Saved locally.',{exact:true}).waitFor();}
async function quiz(page){await page.locator('.btn-start-quiz').focus();await page.locator('.btn-start-quiz').press('Enter');await page.locator('.quiz-option').first().waitFor();}
async function answer(page){for(let i=0;i<4;i++){await page.locator('.quiz-option').first().click();await page.locator('#btn-quiz-next').click();}}
async function preview(page,bytes){await page.locator('#progress-import').click();await page.locator('#progress-file').setInputFiles({name:'empty-qa.zshacademy',mimeType:'application/octet-stream',buffer:bytes});await page.locator('#progress-submit').click();await page.getByText('Confirm replacement',{exact:true}).waitFor();}
try{
 for(const [engine,launcher] of Object.entries({chromium,firefox})){
  const browser=await launcher.launch({headless:true});
  try{
   const ctx=await browser.newContext(),a=await ctx.newPage(),b=await ctx.newPage(),errors=[];
   for(const page of [a,b])page.on('pageerror',e=>errors.push(e.message));
   await a.goto(url+'/');await a.locator('.topic-card').first().waitFor();
   const empty=Buffer.from(await a.evaluate(async()=>Array.from(await AcademyBackup.encodeBackup(await progressTransaction(()=>portableProgress(),{acceptNewEpoch:true})))));
   await lesson(a,'terminal-basics');await lesson(b,'variables');
   // The original reproduced sequence plus genuinely overlapping UI mutations.
   await Promise.all([finish(a),finish(b)]);
   let saved=await snapshot(a);assert.deepEqual([...saved.learning.completed].sort(),['terminal-basics','variables']);
   await a.reload();await a.locator('#finish-lesson').waitFor();
   assert.deepEqual((await a.evaluate(()=>LEARNING.completed)).sort(),['terminal-basics','variables']);console.log(engine+' concurrent lessons PASS');
   await Promise.all([quiz(a),quiz(b)]);await Promise.all([answer(a),answer(b)]);
   await Promise.all([a.locator('.quiz-result-score').waitFor(),b.locator('.quiz-result-score').waitFor()]);
   saved=await snapshot(a);assert.equal(saved.progress.attempts.length,2);assert.equal(new Set(saved.progress.attempts.map(x=>x.id)).size,2);
   await Promise.all([a.evaluate(()=>showQuizResults()),b.evaluate(()=>showQuizResults())]);assert.equal((await snapshot(a)).progress.attempts.length,2);console.log(engine+' simultaneous submissions and duplicate prevention PASS');
   await Promise.all([a.evaluate(()=>closeQuiz()),b.evaluate(()=>closeQuiz())]);
   await a.goto(url+'/#progress');await a.locator('#progress-import').waitFor();await preview(a,empty);
   await lesson(b,'conditionals');await finish(b);
   await a.locator('#progress-submit').click();await a.locator('#progress-dialog-status').getByText('Progress changed after preview. Review the backup again.',{exact:true}).waitFor();
   assert.equal((await snapshot(a)).learning.completed.length,3);await a.locator('#progress-cancel').click();console.log(engine+' stale import preview rejected PASS');
   await quiz(b);await preview(a,empty);
   await Promise.all([a.waitForNavigation(),a.locator('#progress-submit').click()]);await a.locator('#progress-import').waitFor();
   assert.equal((await snapshot(a)).learning.completed.length,0);
   // A pre-restore assessment must not write into the new profile.
   await answer(b);await b.getByText('Assessment not saved',{exact:true}).waitFor();
   assert.equal((await snapshot(a)).progress.attempts.length,0);console.log(engine+' stale assessment rejected PASS');await b.locator('#quiz-modal').getByRole('button',{name:'Close',exact:true}).click();
   await a.locator('#progress-rollback').click();await a.locator('#progress-submit').waitFor();
   await Promise.all([a.waitForNavigation(),a.locator('#progress-submit').click()]);await a.locator('#progress-import').waitFor();
   saved=await snapshot(a);assert.equal(saved.learning.completed.length,3);assert.equal(saved.progress.attempts.length,2);
   await b.reload();await b.locator('#finish-lesson').waitFor();assert.equal(await b.evaluate(()=>LEARNING.completed.length),3);
   await lesson(b,'loops');
   await b.evaluate(()=>{window.__qaSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='zsh-academy-learning-v1')throw new DOMException('QA quota','QuotaExceededError');return window.__qaSetItem.call(this,key,value);};});
   await b.locator('#finish-lesson').click();await b.locator('#lesson-status').getByText(/Learning progress could not be saved/).waitFor();
   assert.equal(await b.locator('#finish-lesson').isDisabled(),false);assert.ok(!(await snapshot(a)).learning.completed.includes('loops'));
   await b.evaluate(()=>{Storage.prototype.setItem=window.__qaSetItem});await finish(b);assert.ok((await snapshot(a)).learning.completed.includes('loops'));
   assert.deepEqual(errors,[]);
   const unsupported=await browser.newContext();await unsupported.addInitScript(()=>Object.defineProperty(navigator,'locks',{value:undefined,configurable:true}));
   const u=await unsupported.newPage();await u.goto(url+'/#topic/terminal-basics');await u.locator('#finish-lesson').waitFor();await u.locator('#finish-lesson').click();
   await u.locator('#lesson-status').getByText(/does not support safe progress synchronization/).waitFor();assert.equal(await u.evaluate(()=>localStorage.getItem('zsh-academy-learning-v1')),null);assert.equal(await u.locator('#finish-lesson').isDisabled(),false);
   await unsupported.close();await ctx.close();evidence.push({engine,lessonCount:4,attemptCount:2,stalePreviewRejected:true,staleQuizRejected:true,undoRestored:true,quotaRetry:true,unsupportedReadOnly:true,errors:[]});
   console.log('PHASE5_PERSISTENCE '+JSON.stringify(evidence.at(-1)));
  }finally{await browser.close()}
 }
 await mkdir('browser-evidence',{recursive:true});await writeFile('browser-evidence/phase5-persistence.json',JSON.stringify(evidence,null,2));
}finally{server.close()}
