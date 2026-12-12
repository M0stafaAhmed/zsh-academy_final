import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {cpus,totalmem} from 'node:os';
import {chromium} from 'playwright';
const baseline='f38f0fe37a507902bf77be5a1c0ff47bcef500c4';
const released='79a761f0a60d1ec7513c0b610d6f195df47dfc89';
const old={},current={};
for(const name of ['index.html','script.js','style.css'])old[name]=execFileSync('git',['show',baseline+':'+name]);
for(const name of ['index.html','academy.js','style.css','favicon.svg','certificate-vendor.js'])current[name]=await readFile(new URL('../dist/'+name,import.meta.url));
const types={html:'text/html',js:'application/javascript',css:'text/css',svg:'image/svg+xml'};
const packs={baseline:old,release:current};
const zipped=Object.fromEntries(Object.entries(packs).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([n,b])=>[n,gzipSync(b)]))]));
const server=createServer((req,res)=>{const [,version,file='']=new URL(req.url,'http://localhost').pathname.split('/');const name=file||'index.html';const bytes=zipped[version]?.[name];if(!bytes){res.writeHead(404);res.end();return}res.writeHead(200,{'Content-Type':types[name.split('.').at(-1)],'Content-Encoding':'gzip','Content-Length':bytes.length,'Cache-Control':'no-store'});res.end(bytes);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const candidate=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const result={baseline,released,candidate,runner:{cpu:cpus()[0]?.model,cores:cpus().length,ramBytes:totalmem(),browser:browser.version(),node:process.version},trials:12,profiles:{},budgets:{p50Ratio:1.25,p95Ratio:1.25,desktopSlackMs:75,mobileSlackMs:150},externalNetwork:'blocked identically',cache:'fresh browser context per trial, no-store',payload:{}};
for(const [v,files] of Object.entries(packs)){const names=Object.keys(files).filter(n=>!['certificate-vendor.js','favicon.svg'].includes(n));result.payload[v]={raw:names.reduce((s,n)=>s+files[n].length,0),gzip:names.reduce((s,n)=>s+zipped[v][n].length,0),lazyVendorGzip:zipped[v]['certificate-vendor.js']?.length??0};}
function stats(a){const b=[...a].sort((x,y)=>x-y);return {p50:+((b[5]+b[6])/2).toFixed(2),p95:+b[Math.ceil(.95*b.length)-1].toFixed(2),min:+b[0].toFixed(2),max:+b.at(-1).toFixed(2)}}
async function trial(v,profile){
 const ctx=await browser.newContext({viewport:profile.viewport,reducedMotion:'no-preference'});
 try{
 await ctx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:profile.cpu});
 await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
 if(profile.cpu>1)await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:625000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/'+v+'/',{waitUntil:'domcontentloaded'});
 await page.locator('.topic-card').first().waitFor();assert.equal(await page.locator('.topic-card').count(),18);
 const initial=await page.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const n=performance.getEntriesByType('navigation')[0];return {ready:performance.now(),dcl:n.domContentLoadedEventEnd, fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime??null,resources:performance.getEntriesByType('resource').map(r=>r.name.split('/').at(-1)),nodes:document.querySelectorAll('*').length}});
 assert.ok(!initial.resources.includes('certificate-vendor.js'),'certificate dependency loaded during startup');
 const lesson=await page.evaluate(async()=>{const t=performance.now();showTopic('terminal-basics');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()-t;});
 await page.locator('#page-topic').waitFor({state:'visible'});assert.ok((await page.locator('#page-topic').innerText()).length>100);
 const home=await page.evaluate(async()=>{const t=performance.now();showHome();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return performance.now()-t;});
 await page.locator('.topic-card').first().waitFor();assert.deepEqual(errors,[]);
 return {...initial,lesson,home};
 }finally{await ctx.close()}
}
try{
 for(const [name,profile] of Object.entries({desktop:{viewport:{width:1366,height:720},cpu:1},mobile:{viewport:{width:390,height:844},cpu:4}})){
  const samples={baseline:[],release:[]};await trial('baseline',profile);await trial('release',profile);
  for(let i=0;i<12;i++){for(const v of (i%2?['release','baseline']:['baseline','release']))samples[v].push(await trial(v,profile));}
  const metrics={};for(const metric of ['ready','dcl','fcp','lesson','home']){const a=samples.baseline.map(s=>s[metric]),b=samples.release.map(s=>s[metric]);if(a.some(x=>x===null)||b.some(x=>x===null)){metrics[metric]={status:'unavailable'};continue;}const x=stats(a),y=stats(b),slack=name==='desktop'?75:150;metrics[metric]={baseline:x,release:y,pass:y.p50<=Math.max(x.p50*1.25,x.p50+slack)&&y.p95<=Math.max(x.p95*1.25,x.p95+slack)};}
  result.profiles[name]={profile,metrics,samples};console.log('PHASE5_PROFILE '+JSON.stringify({name,metrics}));
 }
 result.pass=Object.values(result.profiles).every(p=>['ready','dcl','lesson','home'].every(k=>p.metrics[k]?.pass===true));
 await mkdir('browser-evidence',{recursive:true});await writeFile('browser-evidence/phase5-performance.json',JSON.stringify(result,null,2));console.log('PHASE5_SUMMARY '+JSON.stringify({candidate:result.candidate,runner:result.runner,payload:result.payload,pass:result.pass}));
 assert.ok(result.pass,'Material performance regression against matched original baseline');
}finally{await browser.close();server.close()}
