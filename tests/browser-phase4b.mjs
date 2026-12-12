import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium,firefox} from 'playwright';
const assets={'/':['index.html','text/html'],'/academy.js':['academy.js','application/javascript'],'/style.css':['style.css','text/css'],'/favicon.svg':['favicon.svg','image/svg+xml']};
const server=createServer(async(req,res)=>{const a=assets[new URL(req.url,'http://localhost').pathname];if(!a){res.writeHead(404);res.end();return;}try{const bytes=await readFile(new URL('../dist/'+a[0],import.meta.url));res.writeHead(200,{'Content-Type':a[1]});res.end(bytes);}catch{res.writeHead(500);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/#progress';
const c=await chromium.launch({headless:true});let f;
try{
 f=await firefox.launch({headless:true});const source=await c.newPage({viewport:{width:1366,height:720},acceptDownloads:true}),target=await f.newPage({viewport:{width:390,height:844}}),errors=[];
 for(const page of [source,target])page.on('pageerror',e=>errors.push(e.message));
 await source.goto(url);await source.locator('#progress-export').waitFor();
 // Synthetic local QA profile, not a certified achievement.
 await source.evaluate(async()=>{await progressTransaction(()=>{finishLesson('terminal-basics');visitLesson('terminal-basics');saveState();});renderProgress();});
 await source.locator('#progress-export').click();await source.locator('#progress-password').fill('QA-transfer-2026');
 const pending=source.waitForEvent('download');await source.locator('#progress-submit').click();const download=await pending;
 assert.ok(download.suggestedFilename().endsWith('.zshacademy'));const bytes=await readFile(await download.path());
 assert.ok(bytes.subarray(0,17).toString().startsWith('ZSHACADEMY-BACKUP'));
 await target.goto(url);await target.locator('#progress-import').waitFor();
 await target.evaluate(async()=>{await progressTransaction(()=>{finishLesson('variables');saveState();});renderProgress();});
 const snapshot=()=>target.evaluate(()=>rawProgress());const before=await snapshot();
 async function selectFile(password){await target.locator('#progress-import').click();await target.locator('#progress-file').setInputFiles({name:'qa.zshacademy',mimeType:'application/octet-stream',buffer:bytes});await target.locator('#progress-password').fill(password);await target.locator('#progress-submit').click();}
 await selectFile('wrong-password');await target.locator('#progress-dialog-status').getByText('Incorrect passphrase or unreadable protected backup.',{exact:true}).waitFor();assert.deepEqual(await snapshot(),before);
 await target.locator('#progress-cancel').click();await selectFile('QA-transfer-2026');
 await target.locator('#progress-submit').getByText('Confirm replacement',{exact:true}).waitFor();assert.deepEqual(await snapshot(),before);
 await target.locator('#progress-cancel').click();assert.deepEqual(await snapshot(),before);
 await selectFile('QA-transfer-2026');await target.locator('#progress-submit').getByText('Confirm replacement',{exact:true}).waitFor();
 await Promise.all([target.waitForNavigation(),target.locator('#progress-submit').click()]);await target.locator('#progress-import').waitFor();
 assert.deepEqual(await target.evaluate(()=>LEARNING.completed),['terminal-basics']);assert.equal(await target.evaluate(()=>getTotalProgress()),0);
 await target.locator('#progress-rollback').click();await Promise.all([target.waitForNavigation(),target.locator('#progress-submit').click()]);await target.locator('#progress-import').waitFor();assert.deepEqual(await target.evaluate(()=>LEARNING.completed),['variables']);
 assert.ok(await target.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS real browser Phase 4B: Chromium encrypted download, Firefox mobile import, wrong password, preview cancellation, replacement, reload, undo, no page errors');
}finally{await f?.close();await c.close();server.close();}
