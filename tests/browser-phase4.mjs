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
 // Observe the real waveform geometry, origin and palette handoff under both media settings.
 await mkdir('browser-evidence',{recursive:true});
 async function capture(name,p=page){const buf=await p.screenshot({animations:'allow'});await writeFile('browser-evidence/'+name+'.png',buf);return PNG.sync.read(buf);}
 async function idle(p=page){await p.waitForFunction(()=>!document.documentElement.hasAttribute('data-theme-transitioning'));assert.equal(await p.locator('#theme-toggle').getAttribute('aria-busy'),null);assert.equal(await p.locator('.theme-wave').count(),0);}
 await page.setViewportSize({width:1366,height:720});
 for(const preference of ['no-preference','reduce']){
  await page.emulateMedia({reducedMotion:preference});
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),preference==='reduce');
  const trace=page.locator('.signal-traveller');
  const dash=await trace.evaluate(el=>getComputedStyle(el).strokeDashoffset);await page.waitForTimeout(220);
  assert.notEqual(await trace.evaluate(el=>getComputedStyle(el).strokeDashoffset),dash,'idle signal is static');
  for(const target of ['light','dark']){
   await page.evaluate(()=>{
    window.__waveSamples=[];const tick=()=>{const svg=document.querySelector('.theme-wave');if(!svg)return;const upper=svg.querySelector('.wave-upper'),lower=svg.querySelector('.wave-lower'),core=svg.querySelector('.wave-core');const a=upper.getBBox(),b=lower.getBBox(),c=core.getBBox();window.__waveSamples.push({stage:svg.dataset.stage,theme:document.documentElement.dataset.theme,top:a.y,bottom:b.y+b.height,width:c.width,left:c.x,core:core.getAttribute('d'),fillOpacity:Number(getComputedStyle(svg.querySelector('.wave-fill')).fillOpacity),edgeOpacity:Number(getComputedStyle(upper).opacity)});requestAnimationFrame(tick);};document.getElementById('theme-toggle').addEventListener('click',()=>requestAnimationFrame(tick),{once:true});
   });
   const origin=await page.locator('.signal-diagram .signal-line').evaluate(el=>{const p=el.getPointAtLength(0).matrixTransform(el.getScreenCTM());return [p.x,p.y]});
   await page.locator('#theme-toggle').click();
   await page.locator('.theme-wave[data-stage="breakout"]').waitFor({state:'visible'});await capture(preference+'-'+target+'-breakout');
   await page.locator('.theme-wave[data-stage="expanding"]').waitFor({state:'visible'});await page.waitForTimeout(180);await capture(preference+'-'+target+'-expand');
   await page.locator('.theme-wave[data-stage="settling"]').waitFor({state:'visible'});await capture(preference+'-'+target+'-handoff');
   await idle();const samples=await page.evaluate(()=>window.__waveSamples);
   const first=samples[0],mid=samples.filter(x=>x.stage==='expanding'),handoff=samples.find(x=>x.theme===target);
   assert.ok(first&&first.stage==='breakout'&&Math.abs(first.left-origin[0])<35,'wave did not originate at the instrument '+JSON.stringify({first,origin}));
   assert.ok(mid.length>=5&&mid.some(x=>x.width>=1365),'wave did not break across the screen');
   assert.ok(mid.at(-1).top<mid[0].top&&mid.at(-1).bottom>mid[0].bottom,'wave must expand both vertically');
   assert.ok(handoff&&handoff.top<=0&&handoff.bottom>=720,'theme changed before full coverage');
   assert.ok(samples.every(x=>x.fillOpacity>=0&&x.fillOpacity<=.851),'fill must never become opaque');
   assert.ok(first.fillOpacity>=.84&&mid.some(x=>x.fillOpacity<.80),'fill must progressively blend during expansion');
   assert.ok(handoff.fillOpacity<=.701&&handoff.fillOpacity>.35,'handoff must leave at least 30% of destination interface visible');
   assert.ok(mid.every(x=>x.edgeOpacity>=.999),'expanding signal edges must stay crisp');
   assert.ok(samples.every((x,i)=>!i||x.fillOpacity<=samples[i-1].fillOpacity+.001),'opacity must not jump upward');
   console.log('PASS real Chromium: '+preference+' '+target+' translucent handoff fill='+handoff.fillOpacity+' maxFill='+Math.max(...samples.map(x=>x.fillOpacity))+' frames='+samples.length);
   assert.equal(await page.locator('html').getAttribute('data-theme'),target);
   await capture(preference+'-'+target+'-after');
   console.log('PASS real Chromium: '+preference+' '+target+' animated instrument, anchored breakout, bilateral expansion, covered handoff; frames '+samples.length);
  }
 }
 await page.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'zsh-academy-theme',newValue:'light'})));assert.equal(await page.locator('html').getAttribute('data-theme'),'light');assert.equal(await page.locator('.theme-wave').count(),0);
 await page.evaluate(()=>window.dispatchEvent(new StorageEvent('storage',{key:'zsh-academy-theme',newValue:'dark'})));assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.emulateMedia({reducedMotion:'no-preference'});
 // Rapid requests must settle on the last requested theme; resizing cancels safely.
 await page.locator('#theme-toggle').evaluate(el=>{el.click();el.click();el.click();});
 await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-theme-transitioning')&&document.documentElement.dataset.theme==='light');
 await idle();assert.equal(await page.evaluate(()=>localStorage.getItem('zsh-academy-theme')),'light');
 await page.locator('#theme-toggle').click();await page.setViewportSize({width:1280,height:720});await idle();
 assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.setViewportSize({width:1366,height:720});await page.locator('#theme-toggle').click();await idle();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 console.log('PASS real Chromium: rapid toggles, resize cancellation and restart');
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
 // Unsupported API and native rejection must switch once and release busy state.
 for(const mode of ['unsupported','rejected']){
  const fallback=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'no-preference'});
  await fallback.addInitScript(mode=>Object.defineProperty(document,'startViewTransition',{value:mode==='unsupported'?undefined:()=>{throw Error('forced rejection')},configurable:true}),mode);
  await fallback.goto(url);await fallback.locator('.topic-card').first().waitFor();
  for(const target of ['light','dark']){await fallback.locator('#theme-toggle').click();await fallback.locator('.theme-wave').waitFor({state:'visible'});await idle(fallback);assert.equal(await fallback.locator('html').getAttribute('data-theme'),target);}
  await fallback.close();
 }
 console.log('PASS real Chromium: waveform works without native API');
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
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#theme-toggle').click();await page.locator('.theme-wave').waitFor({state:'visible'});await idle();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:844});await page.goto(url);await page.locator('.topic-card').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+width);}
 await page.setViewportSize({width:390,height:844});await page.goto(url);await page.locator('#sidebar-open-btn').click();assert.ok(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')));await page.locator('#level-selector button').nth(2).click();await page.locator('#sb-nav .level-group:visible .topic-link').first().click();await page.waitForURL(/#topic\//);assert.equal(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')),false);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS real Chromium: reduced motion, theme reload, four viewport home widths, mobile lesson navigation, no page errors');
}finally{await browser.close();server.close();}
