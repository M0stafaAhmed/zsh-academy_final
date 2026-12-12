import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {PDFDocument} from 'pdf-lib';
const assets={'/':['index.html','text/html'],'/academy.js':['academy.js','application/javascript'],'/style.css':['style.css','text/css'],'/favicon.svg':['favicon.svg','image/svg+xml'],'/certificate-vendor.js':['certificate-vendor.js','application/javascript']};
const server=createServer(async(req,res)=>{const a=assets[new URL(req.url,'http://localhost').pathname];if(!a){res.writeHead(404);res.end();return;}try{const bytes=await readFile(new URL('../dist/'+a[0],import.meta.url));res.writeHead(200,{'Content-Type':a[1]});res.end(bytes);}catch{res.writeHead(500);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:900},acceptDownloads:true}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:'+server.address().port;
 await page.goto(url+'/#certificate');await page.locator('#cert-canvas').waitFor();assert.ok(await page.locator('#cert-form').isHidden());assert.equal(await page.locator('#certificate-state').textContent(),'In progress');
 await mkdir('browser-evidence',{recursive:true});await page.screenshot({path:'browser-evidence/certificate-locked.png'});
 // Isolated synthetic fixture: exercise the public import path and ensure test marking survives.
 const bytes=await page.evaluate(async()=>{const data=portableProgress();data.progress.completedLevels=LEVELS.map(l=>l.id);data.progress.historicalScores.best=Object.fromEntries(LEVELS.map(l=>[l.id,{score:3,total:4,passed:true}]));data.progress.qaFixture=true;data.progress.certName='Zsh Academy QA - Sample (TEST ONLY)';data.learning.completed=TOPICS.map(t=>t.id);data.learning.practiced=TOPICS.map(t=>t.id);return Array.from(await AcademyBackup.encodeBackup(validatePortable(data)));});
 await page.goto(url+'/#progress');await page.locator('#progress-import').click();await page.locator('#progress-file').setInputFiles({name:'sample.zshacademy',mimeType:'application/octet-stream',buffer:Buffer.from(bytes)});await page.locator('#progress-submit').click();await page.getByText('Confirm replacement',{exact:true}).waitFor();assert.ok((await page.locator('#progress-preview').textContent()).includes('SYNTHETIC QA'));
 await Promise.all([page.waitForNavigation(),page.locator('#progress-submit').click()]);
 await page.goto(url+'/#certificate');await page.locator('#cert-canvas').waitFor();assert.equal(await page.locator('#certificate-state').textContent(),'QA eligible — sample only');
 assert.ok(await page.locator('#cert-download').isDisabled());await page.locator('#cert-name-input').fill('مصطفى أحمد');await page.locator('#cert-ack').check();await page.waitForFunction(()=>document.querySelector('#cert-preview-caption').textContent.includes('ZSH-QA-'));
 assert.equal(await page.locator('#cert-canvas').getAttribute('aria-label'),'Synthetic QA sample for مصطفى أحمد');
 const color=await page.locator('#cert-canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(100,920,1,1).data));assert.deepEqual(color,[245,245,239,255]);
 await page.screenshot({path:'browser-evidence/certificate-eligible.png'});
 const pending=page.waitForEvent('download');await page.locator('#cert-download').click();const d=await pending;assert.match(d.suggestedFilename(),/^ZSH-QA-.*\.pdf$/);const pdfBytes=await readFile(await d.path());assert.ok(pdfBytes.length>20000);const pdf=await PDFDocument.load(pdfBytes);assert.equal(pdf.getPageCount(),1);assert.ok(Math.abs(pdf.getPage(0).getWidth()-841.89)<.1);assert.ok(Math.abs(pdf.getPage(0).getHeight()-595.28)<.1);assert.ok(pdf.getSubject().includes('not valid for completion'));await writeFile('browser-evidence/certificate-QA.pdf',pdfBytes);
 assert.ok(!(await page.evaluate(()=>localStorage.getItem('zsh-academy-state-v3'))).includes('مصطفى أحمد'));
 await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:'browser-evidence/certificate-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('PASS real Chromium Phase 4C: locked preview visible, imported QA state, Arabic name, removed QA stripe, PDF download and A4 landscape dimensions, mobile width and no saved new name');
}finally{await browser.close();server.close();}
