import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const assets={'/':['index.html','text/html'],'/academy.js':['academy.js','application/javascript'],'/style.css':['style.css','text/css'],'/favicon.svg':['favicon.svg','image/svg+xml']};
const server=createServer(async(req,res)=>{const a=assets[new URL(req.url,'http://localhost').pathname];if(!a){res.writeHead(404);res.end();return}try{const b=await readFile(new URL('../dist/'+a[0],import.meta.url));res.writeHead(200,{'Content-Type':a[1]});res.end(b)}catch{res.writeHead(500);res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
try{
 const ctx=await browser.newContext(),a=await ctx.newPage(),b=await ctx.newPage();
 const errors=[];for(const page of [a,b])page.on('pageerror',e=>errors.push(e.message));
 await a.goto(url+'/#topic/terminal-basics');await a.locator('#finish-lesson').waitFor();
 await b.goto(url+'/#topic/variables');await b.locator('#finish-lesson').waitFor();
 await a.locator('#finish-lesson').click();
 const first=await a.evaluate(()=>JSON.parse(localStorage.getItem('zsh-academy-learning-v1')).completed);
 assert.deepEqual(first,['terminal-basics']);
 await b.locator('#finish-lesson').click();
 const second=await b.evaluate(()=>JSON.parse(localStorage.getItem('zsh-academy-learning-v1')).completed);
 await a.reload();await a.locator('#finish-lesson').waitFor();
 const afterReload=await a.evaluate(()=>LEARNING.completed);
 const result={first,second,afterReload,errors,pass:['terminal-basics','variables'].every(id=>afterReload.includes(id))};
 await mkdir('browser-evidence',{recursive:true});await writeFile('browser-evidence/phase5-persistence.json',JSON.stringify(result,null,2));console.log('PHASE5_PERSISTENCE '+JSON.stringify(result));
 assert.deepEqual(errors,[]);assert.ok(result.pass,'Two independent tabs must not silently lose a previously saved lesson completion');
}finally{await browser.close();server.close()}
