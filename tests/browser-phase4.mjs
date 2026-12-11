import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {PNG} from 'pngjs';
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
 // Pixel-level oracle: a mid-animation frame must contain both actual endpoint palettes.
 await mkdir('browser-evidence',{recursive:true});
 async function capture(name,p=page){const buf=await p.screenshot({animations:'allow'});await writeFile('browser-evidence/'+name+'.png',buf);return PNG.sync.read(buf);}
 function compare(before,after,middle){let total=0,oldPixels=0,newPixels=0,mixed=0;const dist=(a,b,i)=>Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
  for(let y=12;y<before.height-12;y+=13)for(let x=12;x<before.width-12;x+=13){const i=(y*before.width+x)*4;if(dist(before.data,after.data,i)<120)continue;total++;if(dist(middle.data,before.data,i)<=24)oldPixels++;else if(dist(middle.data,after.data,i)<=24)newPixels++;else mixed++;}
  return {total,old:oldPixels/total,new:newPixels/total,mixed:mixed/total};
 }
 for(const target of ['light','dark']){
   await page.locator('#theme-toggle').hover();await page.waitForTimeout(260);
   const before=await capture(target+'-before');
   await page.locator('#theme-toggle').click();
   await page.waitForFunction(()=>document.documentElement.hasAttribute('data-theme-sweep'));
   await page.waitForFunction(()=>getComputedStyle(document.documentElement,'::view-transition-new(root)').animationName.includes('academy-reveal'));
   const middle=[];for(let i=0;i<3;i++){await page.waitForTimeout(120);middle.push(await capture(target+'-mid-'+i));}
   await page.waitForFunction(expected=>!document.documentElement.hasAttribute('data-theme-sweep')&&document.documentElement.dataset.theme===expected,target);
   await page.waitForTimeout(150);const after=await capture(target+'-after');
   const metrics=middle.map(m=>compare(before,after,m));
   assert.ok(metrics.some(m=>m.total>500&&m.old>.12&&m.new>.12&&m.mixed<.18),'Expected actual old and new palettes in one frame: '+JSON.stringify(metrics));
   console.log('PASS real Chromium: '+target+' opaque rendered theme sweep pixels '+JSON.stringify(metrics));
 }
 assert.equal(await page.locator('#btn-hide-sidebar').count(),0);
 assert.ok((await page.locator('#btn-pin-sidebar').boundingBox()).y<(await page.locator('.rail-link').first().boundingBox()).y);
 async function railBoxes(){return page.locator('.workbench-rail .academy-brand,.workbench-rail .rail-icon,.workbench-rail .rail-link').evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]}));}
 for(const [width,height] of [[1440,900],[1366,720],[1024,600],[768,500]]){
   await page.setViewportSize({width,height});await page.locator('#btn-pin-sidebar').scrollIntoViewIfNeeded();
   const original=await railBoxes();
   await page.locator('#btn-pin-sidebar').click();assert.equal(await page.locator('#workbench-panel').evaluate(e=>e.inert),true);
   await page.waitForTimeout(350);const collapsed=await railBoxes();
   assert.ok(original.every((r,i)=>r.every((v,j)=>Math.abs(v-collapsed[i][j])<=.5)),'rail offset at '+width+': '+JSON.stringify({original,collapsed}));
   assert.ok(await page.locator('.rail-link[href="#home"]').isVisible());assert.equal(Math.round((await page.locator('#sidebar').boundingBox()).width),64);
   if(width===1366)await capture('rail-collapsed');
   await page.locator('#btn-pin-sidebar').click();await page.waitForTimeout(350);
   const reopened=await railBoxes();assert.ok(original.every((r,i)=>r.every((v,j)=>Math.abs(v-reopened[i][j])<=.5)));
   if(width===1366)await capture('rail-expanded');
 }
 await page.setViewportSize({width:1440,height:900});await page.locator('#level-selector button').nth(2).click();assert.equal(await page.locator('#sb-nav .level-group:visible').count(),1);
 console.log('PASS real Chromium: all rail control rectangles invariant across collapse and expansion at four desktop widths');
 // Force the non-native path; sample the actual closed shutter and verify theme handoff.
 const fallback=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'no-preference'});
 await fallback.addInitScript(()=>Object.defineProperty(document,'startViewTransition',{value:undefined,configurable:true}));
 await fallback.goto(url);await fallback.locator('.topic-card').first().waitFor();
 for(const target of ['light','dark']){
  await fallback.evaluate(()=>{window.__shutterWitness=null;const observer=new MutationObserver(()=>{const layer=document.querySelector('.theme-shutter[data-covered=true]');if(!layer)return;const cover=[...layer.querySelectorAll('.shutter-blade')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right]});window.__shutterWitness={cover,theme:document.documentElement.dataset.theme};observer.disconnect();});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-covered']});});
  await fallback.locator('#theme-toggle').click();await fallback.locator('.theme-shutter').waitFor({state:'visible'});
  await fallback.waitForFunction(()=>window.__shutterWitness!==null);
  const witness=await fallback.evaluate(()=>window.__shutterWitness),cover=witness.cover;
  assert.ok(cover[0][0]<=0.5&&cover[1][1]>=1023.5&&cover[0][1]>=cover[1][0]-.5,'shutter coverage '+JSON.stringify(cover));
  assert.equal(witness.theme,target);
  await capture('fallback-'+target+'-covered',fallback);
  await fallback.locator('.theme-shutter').waitFor({state:'detached'});assert.equal(await fallback.locator('html').getAttribute('data-theme'),target);
 }
 await fallback.close();console.log('PASS real Chromium: forced compatibility shutters cover entire viewport at palette handoff in both directions');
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
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#theme-toggle').click();assert.equal(await page.locator('.theme-shutter').count(),0);assert.equal(await page.locator('html').getAttribute('data-theme-sweep'),null);assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:844});await page.goto(url);await page.locator('.topic-card').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+width);}
 await page.setViewportSize({width:390,height:844});await page.goto(url);await page.locator('#sidebar-open-btn').click();assert.ok(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')));await page.locator('#level-selector button').nth(2).click();await page.locator('#sb-nav .level-group:visible .topic-link').first().click();await page.waitForURL(/#topic\//);assert.equal(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')),false);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS real Chromium: reduced motion, theme reload, four viewport home widths, mobile lesson navigation, no page errors');
}finally{await browser.close();server.close();}
