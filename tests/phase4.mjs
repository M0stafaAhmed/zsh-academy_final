import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),css=read('style.css'),js=read('script.js'),appearance=read('app/appearance.js');
const {signalFrame,signalPath,SIGNAL_POINTS,resolveAcademyTheme,lessonMatches}=new Function(appearance+'\nreturn {signalFrame,signalPath,SIGNAL_POINTS,resolveAcademyTheme,lessonMatches}')();
for(const [w,h] of [[320,568],[390,844],[768,1024],[1366,720],[1920,1080]]){
 const origin=SIGNAL_POINTS.map(([x,y])=>[w/2+x/360*100,h/2+y/240*80]);
 const first=signalFrame(origin,w,h,0),wide=signalFrame(origin,w,h,.30),mid=signalFrame(origin,w,h,.56),last=signalFrame(origin,w,h,.82);
 assert.equal(JSON.stringify(first.points),JSON.stringify(origin));
 assert.equal(wide.points[0][0],-2);assert.equal(wide.points.at(-1)[0],w+2);
 assert.ok(mid.upper.every((p,i)=>p[1]<wide.upper[i][1]&&mid.lower[i][1]>wide.lower[i][1]));
 assert.ok(last.upper.every(p=>p[1]<=0)&&last.lower.every(p=>p[1]>=h));assert.equal(last.covered,true);assert.equal(signalFrame(origin,w,h,1).opacity,0);
 assert.equal(first.fillOpacity,.85);assert.ok(Math.abs(last.fillOpacity-.70)<1e-9);assert.equal(signalFrame(origin,w,h,1).fillOpacity,0);
 let previous=1;for(let i=0;i<=100;i++){const m=signalFrame(origin,w,h,i/100);assert.ok(m.fillOpacity>=0&&m.fillOpacity<=.85+1e-9&&m.fillOpacity<=previous+1e-9);previous=m.fillOpacity;}
 assert.equal(mid.opacity,1);assert.equal(last.opacity,1);
}
assert.ok(signalPath().startsWith('M10 155 L68 155 L95 94'));
assert.equal(resolveAcademyTheme('light'),'light');assert.equal(resolveAcademyTheme('invalid'),'dark');
assert.equal(lessonMatches({title:'Shell Options',description:'Error handling',tags:['setopt'],sections:[{heading:'Scripting Options'}]},'shell error'),true);
assert.equal(lessonMatches({title:'Shell Options',description:'Error handling',tags:[],sections:[]},'unknown'),false);
for(const id of ['theme-toggle','search-dialog','search-trigger','back-to-top','sidebar','page-home','page-topic','quiz-modal'])assert.ok(html.includes('id="'+id+'"'));
for(const marker of ['academy-hero','metric-grid','lesson-workspace','lesson-outline','assessment-grid','prefers-reduced-motion','data-theme=light','academy-signal-travel','academy-signal-node','theme-wave'])assert.ok(css.includes(marker));
for(const marker of ['curriculum-section','assessments-section','practice-form','lesson-pagination','curriculum-review'])assert.ok(js.includes(marker));
assert.ok(html.includes('href="favicon.svg"'));assert.ok(read('build.mjs').includes("'favicon.svg'"));
assert.ok(!appearance.includes('document.startViewTransition'));assert.ok(appearance.includes('requestAnimationFrame(tick)'));assert.ok(appearance.includes('if(m.covered)commit()'));assert.ok(js.includes('signalPath()'));assert.ok(css.includes('width:var(--rail-w)'));
console.log('PASS phase 4: shared waveform geometry, fixed rail geometry, theme normalization, search, UI hooks and asset contracts.');

assert.ok(!js.includes("$('.rail-link,.academy-brand').forEach"));

const {rankPalette,paletteItems}=new Function(appearance+'\nreturn {rankPalette,paletteItems}')();
const idx=paletteItems([{id:'demo',title:'Arrays',description:'Parameters',level:2,tags:['array'],sections:[{heading:'Array indexing',body:'native shell'}]}]);
assert.equal(idx.length,6);assert.equal(rankPalette(idx,'indexing','section')[0].href,'#topic/demo/0');assert.equal(rankPalette(idx,'arrays','lesson')[0].href,'#topic/demo');assert.equal(rankPalette(idx,'absent').length,0);assert.ok(html.includes('id="level-selector"'));assert.ok(html.includes('role="combobox"'));assert.ok(js.includes('selectSidebarLevel'));

assert.ok(!html.includes('id="btn-hide-sidebar"'));assert.ok(html.indexOf('id="btn-pin-sidebar"')<html.indexOf('class="rail-nav"'));assert.ok(css.includes('flex:0 0 auto;min-height:64px'));assert.ok(appearance.includes('highlightPaletteText'));

assert.ok(appearance.includes('motion.matches&&!explicit'));assert.ok(appearance.includes("choose(desired==='dark'?'light':'dark',true,true)"));assert.ok(appearance.includes('choose(next.target,next.persist,next.explicit)'));assert.ok(css.includes('animation-duration:3.8s!important'));assert.ok(!appearance.includes('behavior:reduced()'));

const certCode=js.slice(js.indexOf('function renderCertificate()'),js.indexOf('/* ── Init'));
function certificateFixture(pct){const page={innerHTML:''},display={textContent:''},state={certName:'',completedLevels:new Set(),completedAt:null};let saves=0;
 const api=new Function('$','getTotalProgress','STATE','LEVELS','escHtml','saveState',certCode+'\nreturn {renderCertificate,updateCertName}')((q)=>q==='#page-certificate'?page:display,()=>pct,state,[],x=>String(x),()=>saves++);
 api.renderCertificate();api.updateCertName('QA Learner');return {html:page.innerHTML,display:display.textContent,state,saves};}
const sample=certificateFixture(0);assert.ok(sample.html.includes('TEST PREVIEW — NOT VALID FOR COMPLETION'));assert.ok(sample.html.includes('id="cert-name-input"'));assert.ok(sample.html.includes('Print / Save PDF'));assert.ok(sample.html.includes('No course completion is being certified'));assert.equal(sample.saves,0);assert.equal(sample.state.completedLevels.size,0);assert.equal(sample.state.certName,'');assert.equal(sample.display,'QA Learner');
const real=certificateFixture(100);assert.ok(!real.html.includes('TEST PREVIEW'));assert.ok(real.html.includes('has completed the seven-level'));assert.equal(real.saves,1);assert.equal(real.state.certName,'QA Learner');
assert.ok(read('build.mjs').includes("process.env.VERCEL_ENV === 'production'"));
console.log('PASS certificate QA: sample unlocked, real eligibility unchanged, no fabricated progress or saved sample name, production guard');
