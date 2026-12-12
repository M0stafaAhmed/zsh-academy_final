import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import {build as bundleVendor} from 'esbuild';
const root = dirname(fileURLToPath(import.meta.url));
const read = p => readFileSync(resolve(root,p),'utf8');
const order = ['content/curriculum.js','content/quizzes.js','app/state.js','app/highlight.js','content/learning.js','app/learning.js','app/backup.js','app/persistence.js','app/progress.js','app/certificate.js','app/appearance.js','script.js'];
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
await bundleVendor({stdin:{contents:"export {PDFDocument} from 'pdf-lib'; export {default as QRCode} from 'qrcode';",resolveDir:root,sourcefile:'certificate-vendor-entry.js'},bundle:true,format:'esm',platform:'browser',minify:true,outfile:resolve(out,'certificate-vendor.js')});
for(const dir of ['admin','verify']){mkdirSync(resolve(out,dir),{recursive:true});copyFileSync(resolve(root,'registry',dir+'.html'),resolve(out,dir,'index.html'));}
for(const file of ['registry-admin.js','registry-verify.js','registry.css'])copyFileSync(resolve(root,'registry',file),resolve(out,file));
console.log('PASS deployment package: 11 public files; ordered syntax-checked application bundle and local lazy certificate vendor; all local HTML assets present.');
