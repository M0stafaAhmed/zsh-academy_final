import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const files={'/':'index.html','/academy.js':'academy.js','/style.css':'style.css','/favicon.svg':'favicon.svg'};
const types={'/':'text/html','/academy.js':'application/javascript','/style.css':'text/css','/favicon.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(!files[p]){res.writeHead(404);res.end();return;}try{res.writeHead(200,{'Content-Type':types[p]});res.end(await readFile(new URL('../dist/'+files[p],import.meta.url)));}catch{res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});
try{
 const url='http://127.0.0.1:'+server.address().port;
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.locator('.topic-card').first().waitFor();
 assert.equal(await page.locator('.topic-card').count(),18);
 assert.equal(await page.locator('#level-selector button').count(),7);
 await page.locator('#theme-toggle').click();
 await page.locator('.theme-signal[data-target=light]').waitFor({state:'visible'});
 const wash=page.locator('.signal-wash');
 await page.waitForTimeout(75);const first=await wash.evaluate(e=>getComputedStyle(e).clipPath);
 await page.waitForTimeout(150);const second=await wash.evaluate(e=>getComputedStyle(e).clipPath);
 assert.notEqual(first,second);await page.locator('.theme-signal').waitFor({state:'detached'});assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.locator('#theme-toggle').click();await page.locator('.theme-signal[data-target=dark]').waitFor({state:'visible'});
 await page.waitForTimeout(75);const d1=await wash.evaluate(e=>getComputedStyle(e).clipPath);
 await page.waitForTimeout(150);const d2=await wash.evaluate(e=>getComputedStyle(e).clipPath);assert.notEqual(d1,d2);
 await page.locator('.theme-signal').waitFor({state:'detached'});assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 console.log('PASS real Chromium: moving clip-path in both directions, palette handoff and cleanup');
 await page.locator('#btn-pin-sidebar').click();assert.equal(await page.locator('#workbench-panel').evaluate(e=>e.inert),true);assert.ok(await page.locator('.rail-link[href="#home"]').isVisible());
 await page.locator('#btn-pin-sidebar').click();await page.locator('#level-selector button').nth(2).click();assert.equal(await page.locator('#sb-nav .level-group:visible').count(),1);
 await page.keyboard.press('Control+k');await page.locator('#lesson-search').fill('array');await page.locator('[data-scope="section"]').click();assert.ok(await page.locator('#search-results [role=option]').count()>0);
 await page.keyboard.press('ArrowDown');assert.ok(await page.locator('#lesson-search').getAttribute('aria-activedescendant'));await page.keyboard.press('Enter');await page.waitForURL(/#topic\/[^/]+\/\d+$/);
 assert.ok(await page.locator('.lesson-workspace').isVisible());console.log('PASS real Chromium: persistent rail, level selector, command palette keyboard section route');
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#theme-toggle').click();assert.equal(await page.locator('.theme-signal').count(),0);assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:844});await page.goto(url);await page.locator('.topic-card').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+width);}
 await page.setViewportSize({width:390,height:844});await page.goto(url);await page.locator('#sidebar-open-btn').click();assert.ok(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')));await page.locator('#level-selector button').nth(2).click();await page.locator('#sb-nav .level-group:visible .topic-link').first().click();await page.waitForURL(/#topic\//);assert.equal(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')),false);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS real Chromium: reduced motion, theme reload, four viewport home widths, mobile lesson navigation, no page errors');
}finally{await browser.close();server.close();}
