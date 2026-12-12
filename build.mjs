import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
// QA fixture must never ship in a production build.
if (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_TARGET_ENV === 'production') throw Error('Certificate test branch cannot build for production');
const root = dirname(fileURLToPath(import.meta.url));
const read = p => readFileSync(resolve(root,p),'utf8');
const order = ['content/curriculum.js','content/quizzes.js','app/state.js','app/highlight.js','content/learning.js','app/learning.js','app/appearance.js','script.js'];
const source = read('index.html');
const expected = order.map(p=>'<script src="'+p+'"></script>').join('\n');
if (!source.includes(expected)) throw Error('Unexpected application script order');
const bundle = order.map(p=>read(p)).join('\n;\n');
new vm.Script(bundle,{filename:'academy.js'});
const page = source.replace(expected,'<script src="academy.js"></script>');
if ((page.match(/<script src=/g)||[]).length !== 1) throw Error('Unexpected script reference');
const out = resolve(root,'dist');
rmSync(out,{recursive:true,force:true}); mkdirSync(out,{recursive:true});
writeFileSync(resolve(out,'index.html'),page);
writeFileSync(resolve(out,'academy.js'),bundle);
for(const file of ['style.css','404.html','favicon.svg']) copyFileSync(resolve(root,file),resolve(out,file));
for(const match of page.matchAll(/(?:src|href)="([^"]+)"/g)){
  const path=match[1]; if(path.startsWith('#') || /^(?:https?:|mailto:)/.test(path)) continue;
  readFileSync(resolve(out,path));
}
console.log('PASS deployment package: 5 public files; one ordered, syntax-checked application bundle; all local HTML assets present.');
