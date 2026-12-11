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
 // Verify the application color itself, not just a decorative clip-path.
 const bg=()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor);
 const dark=await bg();
 for(const target of ['light','dark']){
   const before=await bg();await page.locator('#theme-toggle').click();
   await page.locator('.theme-signal[data-target='+target+']').waitFor({state:'visible'});
   const fx=page.locator(target==='light'?'.ring-a':'.signal-scan');
   const values=[];const transforms=[];
   for(let i=0;i<5;i++){await page.waitForTimeout(100);values.push(await bg());transforms.push(await fx.evaluate(e=>getComputedStyle(e).transform));}
   await page.locator('.theme-signal').waitFor({state:'detached'});
   const after=await bg();assert.notEqual(before,after);assert.equal(await page.locator('html').getAttribute('data-theme'),target);
   assert.ok(new Set(values.filter(v=>v!==before&&v!==after)).size>=3,'application palette did not interpolate: '+JSON.stringify(values));
   assert.ok(new Set(transforms).size>=3,'signal not moving');
   console.log('PASS real Chromium: '+target+' actual body palette intermediate colors '+JSON.stringify(values));
 }
 assert.equal(await bg(),dark);
 assert.equal(await page.locator('#btn-hide-sidebar').count(),0);
 assert.ok((await page.locator('#btn-pin-sidebar').boundingBox()).y<(await page.locator('.rail-link').first().boundingBox()).y);
 console.log('PASS real Chromium: collapse at rail header; no master close');
 await page.locator('#btn-pin-sidebar').click();assert.equal(await page.locator('#workbench-panel').evaluate(e=>e.inert),true);assert.ok(await page.locator('.rail-link[href="#home"]').isVisible());
 await page.locator('#btn-pin-sidebar').click();await page.locator('#level-selector button').nth(2).click();assert.equal(await page.locator('#sb-nav .level-group:visible').count(),1);
 async function checkRows(){const boxes=await page.locator('#search-results [role=option]').evaluateAll(rows=>rows.map(r=>{const b=r.getBoundingClientRect(),title=r.querySelector('b').getBoundingClientRect(),sub=r.querySelector('small').getBoundingClientRect();return {top:b.top,bottom:b.bottom,height:b.height,titleBottom:title.bottom,subTop:sub.top,subBottom:sub.bottom};}));assert.ok(boxes.length>0);for(let i=0;i<boxes.length;i++){const b=boxes[i];assert.ok(b.height>=56&&b.titleBottom<=b.subTop+1&&b.subBottom<=b.bottom+1,'clipped text '+JSON.stringify(b));if(i)assert.ok(b.top>=boxes[i-1].bottom+4,'overlapping rows');}}
 for(const [width,height] of [[1366,720],[800,600],[390,720],[320,568]]){
   await page.setViewportSize({width,height});await page.keyboard.press('Control+k');
   assert.equal(await page.locator('#search-results [role=option]').count(),70);await checkRows();
   assert.ok(await page.locator('#search-results').evaluate(e=>e.scrollHeight>e.clientHeight));
   await page.keyboard.press('ArrowUp');
   assert.ok(await page.locator('#search-results [aria-selected=true]').evaluate(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return r.top>=p.top-2&&r.bottom<=p.bottom+2;}));
   await page.keyboard.press('Escape');
 }
 console.log('PASS real Chromium: all 70 search rows non-overlapping, title/context fit, keyboard scroll at four viewports');
 await page.setViewportSize({width:1440,height:900});
 await page.keyboard.press('Control+k');await page.locator('#lesson-search').fill('array');await page.locator('[data-scope="section"]').click();assert.ok(await page.locator('#search-results [role=option]').count()>0);assert.ok(await page.locator('#search-results mark').count()>0);await checkRows();
 await page.keyboard.press('ArrowDown');assert.ok(await page.locator('#lesson-search').getAttribute('aria-activedescendant'));await page.keyboard.press('Enter');await page.waitForURL(/#topic\/[^/]+\/\d+$/);
 await page.locator('.lesson-workspace').waitFor({state:'visible',timeout:5000});const section=page.url().split('/').pop();assert.ok(await page.locator('#lesson-section-'+section).isVisible());assert.ok(await page.locator('.lesson-workspace').isVisible());console.log('PASS real Chromium: persistent rail, level selector, command palette keyboard section route rendered');
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#theme-toggle').click();assert.equal(await page.locator('.theme-signal').count(),0);assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:844});await page.goto(url);await page.locator('.topic-card').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+width);}
 await page.setViewportSize({width:390,height:844});await page.goto(url);await page.locator('#sidebar-open-btn').click();assert.ok(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')));await page.locator('#level-selector button').nth(2).click();await page.locator('#sb-nav .level-group:visible .topic-link').first().click();await page.waitForURL(/#topic\//);assert.equal(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')),false);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS real Chromium: reduced motion, theme reload, four viewport home widths, mobile lesson navigation, no page errors');
}finally{await browser.close();server.close();}
