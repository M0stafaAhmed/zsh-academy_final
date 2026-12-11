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
 // Independent screenshot oracle: the reveal boundary must fit a circle centred on the theme control,
 // and must fit materially worse to a straight line. A colour-change-only test missed the previous diagonal.
 await mkdir('browser-evidence',{recursive:true});
 async function capture(name,p=page){const buf=await p.screenshot({animations:'allow'});await writeFile('browser-evidence/'+name+'.png',buf);return PNG.sync.read(buf);}
 function geometryOracle(before,after,middle,origin){
  const pts=[],step=8,dist=(a,b,i)=>Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
  for(let y=8;y<before.height-8;y+=step)for(let x=8;x<before.width-8;x+=step){const i=(y*before.width+x)*4;if(dist(before.data,after.data,i)<100)continue;const oldD=dist(middle.data,before.data,i),newD=dist(middle.data,after.data,i);if(Math.min(oldD,newD)>70)continue;pts.push({r:Math.hypot(x-origin.x,y-origin.y),z:x,y,label:newD<oldD});}
  if(pts.length<1000)return {count:pts.length};
  const sorted=[...pts].sort((a,b)=>a.r-b.r);const totalNew=pts.reduce((n,p)=>n+(p.label?1:0),0);let seenNew=0,bestCircle=0,bestRadius=0;
  for(let i=0;i<sorted.length;i++){if(sorted[i].label)seenNew++;const acc=(seenNew+(pts.length-totalNew-(i+1-seenNew)))/pts.length;if(acc>bestCircle){bestCircle=acc;bestRadius=sorted[i].r;}}
  let bestLine=0;
  for(const slope of [-1.5,-1,-.75,-.5,-.25,0,.25,.5,.75,1,1.5]){
   const line=[...pts].sort((a,b)=>(a.z+slope*a.y)-(b.z+slope*b.y));let positives=0;for(const p of line)if(p.label)positives++;let seen=0;
   for(let i=0;i<line.length;i++){if(line[i].label)seen++;const oldInside=(i+1)-seen,newOutside=positives-seen;const acc=(oldInside+newOutside)/pts.length;if(acc>bestLine)bestLine=acc;}
  }
  return {count:pts.length,newRatio:totalNew/pts.length,circleAccuracy:bestCircle,lineAccuracy:bestLine,radius:bestRadius};
 }
 await page.setViewportSize({width:1366,height:720});await page.mouse.move(24,24);
 async function checkRadialTransition(target){
  const before=await capture(target+'-before');
  const origin=await page.locator('#theme-toggle').evaluate(el=>{const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};});
  await page.locator('#theme-toggle').click();
  await page.waitForFunction(()=>{const a=document.getAnimations();return a.some(x=>x.effect?.pseudoElement==='::view-transition-new(root)')&&a.some(x=>x.effect?.pseudoElement==='::view-transition-new(theme-orbit)');});
  const orbitRect=await page.locator('#theme-orbit-layer').boundingBox();assert.ok(orbitRect&&Math.abs(orbitRect.x)<1&&Math.abs(orbitRect.y)<1&&Math.abs(orbitRect.width-1366)<1&&Math.abs(orbitRect.height-720)<1,'orbit overlay must cover the viewport: '+JSON.stringify(orbitRect));
  await page.waitForTimeout(400);const middle=await capture(target+'-mid');
  await page.waitForFunction(expected=>!document.documentElement.hasAttribute('data-theme-transitioning')&&document.documentElement.dataset.theme===expected,target);
  await page.waitForTimeout(50);const after=await capture(target+'-after');
  const measured=geometryOracle(before,after,middle,origin);
  assert.ok(measured.count>1000&&measured.newRatio>.2&&measured.newRatio<.8,'mid-frame did not contain a useful reveal boundary: '+JSON.stringify(measured));
  assert.ok(measured.circleAccuracy>.985,'reveal boundary is not circular: '+JSON.stringify(measured));
  assert.ok(measured.circleAccuracy-measured.lineAccuracy>.02,'reveal is too close to a diagonal wipe: '+JSON.stringify(measured));
  assert.equal(await page.locator('#theme-orbit-layer').evaluate(e=>e.style.visibility),'hidden');
  assert.equal(await page.locator('#theme-orbit-layer').evaluate(e=>e.style.viewTransitionName),'none');
  assert.equal(await page.locator('#theme-toggle').getAttribute('aria-busy'),null);
  console.log('PASS real Chromium: '+target+' radial geometry '+JSON.stringify(measured));
 }
 await checkRadialTransition('light');await checkRadialTransition('dark');
 // Frame-pacing sample without screenshot overhead; report p95 and dropped-frame count.
 await page.evaluate(()=>{window.__themeFrames=[];window.__themeFrameOn=true;let last=null;const tick=t=>{if(!window.__themeFrameOn)return;if(last!==null)window.__themeFrames.push(t-last);last=t;requestAnimationFrame(tick)};requestAnimationFrame(tick);});
 await page.locator('#theme-toggle').click();await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-theme-transitioning'));
 const pacing=await page.evaluate(()=>{window.__themeFrameOn=false;const a=[...window.__themeFrames].sort((x,y)=>x-y);return {frames:a.length,p50:a[Math.floor(a.length*.5)]||0,p95:a[Math.floor(a.length*.95)]||0,over32:a.filter(x=>x>32).length};});
 assert.ok(pacing.frames>=20,'insufficient animation frame samples '+JSON.stringify(pacing));assert.ok(pacing.p95<50,'severe animation frame stalls '+JSON.stringify(pacing));console.log('MEASURE real Chromium: theme animation frame pacing '+JSON.stringify(pacing));
 assert.equal(await page.locator('#theme-orbit-layer').evaluate(e=>e.style.visibility),'hidden');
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
 // Force the non-native path and verify the fallback uses a radial cover, not shutters or a diagonal.
 const fallback=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'no-preference'});
 await fallback.addInitScript(()=>Object.defineProperty(document,'startViewTransition',{value:undefined,configurable:true}));
 await fallback.goto(url);await fallback.locator('.topic-card').first().waitFor();
 for(const target of ['light','dark']){
  await fallback.locator('#theme-toggle').click();await fallback.locator('.theme-radial-fallback').waitFor({state:'visible'});
  await fallback.waitForTimeout(160);
  const clip=await fallback.locator('.theme-radial-fallback').evaluate(e=>getComputedStyle(e).clipPath);
  assert.ok(clip.startsWith('circle('),'fallback must use a radial mask: '+clip);
  await fallback.waitForFunction(expected=>document.documentElement.dataset.theme===expected,target);
  await fallback.locator('.theme-radial-fallback').waitFor({state:'detached'});
  assert.equal(await fallback.locator('html').getAttribute('data-theme'),target);
 }
 await fallback.close();console.log('PASS real Chromium: forced compatibility radial cover-and-reveal in both directions');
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
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#theme-toggle').click();assert.equal(await page.locator('.theme-radial-fallback').count(),0);assert.equal(await page.locator('html').getAttribute('data-theme-transitioning'),null);assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:844});await page.goto(url);await page.locator('.topic-card').first().waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+width);}
 await page.setViewportSize({width:390,height:844});await page.goto(url);await page.locator('#sidebar-open-btn').click();assert.ok(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')));await page.locator('#level-selector button').nth(2).click();await page.locator('#sb-nav .level-group:visible .topic-link').first().click();await page.waitForURL(/#topic\//);assert.equal(await page.locator('#sidebar').evaluate(e=>e.classList.contains('mobile-open')),false);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
 console.log('PASS real Chromium: reduced motion, theme reload, four viewport home widths, mobile lesson navigation, no page errors');
}finally{await browser.close();server.close();}
