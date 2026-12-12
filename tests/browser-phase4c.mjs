import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {PDFDocument} from 'pdf-lib';
import {createRegistryHandler} from '../server/registry.mjs';
const origin='https://zsh-mastery-academy-git-dev-academy-foundation-m0stafaahmed.vercel.app';
const key='local-qa-only-key-for-registry-acceptance-2026';let rows=[],etag=0;
const handler=createRegistryHandler({origin,environment:'preview',adminKey:key,store:{read:async()=>({rows:structuredClone(rows),etag}),write:async(next,expected)=>{if(expected!==etag)return false;rows=structuredClone(next);etag++;return true;}}});
const assets={'/':['index.html','text/html'],'/academy.js':['academy.js','application/javascript'],'/style.css':['style.css','text/css'],'/favicon.svg':['favicon.svg','image/svg+xml'],'/certificate-vendor.js':['certificate-vendor.js','application/javascript'],'/verify/':['verify/index.html','text/html'],'/admin/':['admin/index.html','text/html'],'/registry-admin.js':['registry-admin.js','application/javascript'],'/registry-verify.js':['registry-verify.js','application/javascript'],'/registry.css':['registry.css','text/css']};
const server=createServer(async(req,res)=>{if(req.url.startsWith('/api/certificates')){const parts=[];for await(const chunk of req)parts.push(chunk);const headers=new Headers();for(const [k,v] of Object.entries(req.headers))if(v!==undefined)headers.set(k,Array.isArray(v)?v.join(','):v);const response=await handler(new Request('http://'+req.headers.host+req.url,{method:req.method,headers,...(req.method==='POST'?{body:Buffer.concat(parts)}:{})}));res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;}const a=assets[new URL(req.url,'http://localhost').pathname];if(!a){res.writeHead(404);res.end();return;}try{const bytes=await readFile(new URL('../dist/'+a[0],import.meta.url));res.writeHead(200,{'Content-Type':a[1]});res.end(bytes);}catch{res.writeHead(500);res.end();}});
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
 // Exercise real registration code through the browser, backed by an isolated in-memory store.
 await page.locator('#cert-register').check();
 const registration=page.waitForResponse(r=>r.url().includes('/api/certificates')&&r.request().method()==='POST');
 const registeredDownload=page.waitForEvent('download');await page.locator('#cert-download').click();
 const reply=await registration;assert.equal(reply.status(),201);const registered=await reply.json();
 const downloaded=await registeredDownload;assert.ok(downloaded.suggestedFilename().startsWith('ZSH-QA-'));
 assert.equal(rows.length,1);assert.equal(rows[0].name,'مصطفى أحمد');assert.ok(registered.lookupUrl.startsWith(origin+'/verify/?id='));
 assert.equal(await page.evaluate(r=>certificateQR(r),{lookupUrl:registered.lookupUrl}),registered.lookupUrl);
 const registeredPdf=await readFile(await downloaded.path());assert.equal((await PDFDocument.load(registeredPdf)).getPageCount(),1);await writeFile('browser-evidence/certificate-registered-QA.pdf',registeredPdf);
 await page.goto(url+new URL(registered.lookupUrl).pathname+new URL(registered.lookupUrl).search);
 await page.locator('#lookup-result').waitFor();assert.equal(await page.locator('#lookup-name').textContent(),'مصطفى أحمد');assert.equal(rows[0].lookups,1);
 await page.goto(url+'/admin/');assert.ok(await page.locator('#admin-content').isHidden());await page.locator('#admin-key').fill(key);await page.locator('#admin-form button').click();await page.locator('#admin-content').waitFor();assert.equal(await page.locator('#admin-total').textContent(),'1');assert.equal(await page.locator('#admin-lookups').textContent(),'1');await page.locator('#admin-lock').click();assert.ok(await page.locator('#admin-content').isHidden());
 // Edge throttling may return plain text instead of a JSON response. Simulate only the response, not live traffic.
 await page.route('**/api/certificates?admin=1',route=>route.fulfill({status:429,contentType:'text/plain',body:'Too Many Requests'}));
 await page.locator('#admin-key').fill(key);await page.locator('#admin-form button').click();
 await page.locator('#admin-status').getByText('Too many registry requests. Wait a minute and try again.',{exact:true}).waitFor();
 assert.ok(await page.locator('#admin-content').isHidden());await page.unroute('**/api/certificates?admin=1');
 await page.route('**/api/certificates?id=*',route=>route.fulfill({status:429,contentType:'text/plain',body:'Too Many Requests'}));
 await page.goto(url+new URL(registered.lookupUrl).pathname+new URL(registered.lookupUrl).search);
 await page.locator('#lookup-status').getByText('Too many registry requests. Wait a minute and retry this link.',{exact:true}).waitFor();assert.ok(await page.locator('#lookup-result').isHidden());await page.unroute('**/api/certificates?id=*');
 await page.goto(url+'/#certificate');await page.locator('#cert-canvas').waitFor();await page.locator('#cert-name-input').fill('QA throttled registration');await page.locator('#cert-ack').check();await page.locator('#cert-register').check();
 await page.route('**/api/certificates',route=>route.fulfill({status:429,contentType:'text/plain',body:'Too Many Requests'}));
 await page.locator('#cert-download').click();await page.locator('#cert-status').getByText('Too many registry requests. Wait a minute, or uncheck registration to download locally.',{exact:true}).waitFor();
 await page.locator('#cert-register').uncheck();const localRetry=page.waitForEvent('download');await page.locator('#cert-download').click();assert.ok((await localRetry).suggestedFilename().endsWith('.pdf'));await page.unroute('**/api/certificates');assert.equal(rows.length,1);
 console.log('PASS browser registry: consent, real handler, registered PDF, URL QR payload, lookup and owner dashboard in isolated store; simulated edge 429 handled in all three screens; local PDF still available');
 assert.deepEqual(errors,[]);console.log('PASS real Chromium Phase 4C: locked preview visible, imported QA state, Arabic name, removed QA stripe, PDF download and A4 landscape dimensions, mobile width and no saved new name');
}finally{await browser.close();server.close();}
