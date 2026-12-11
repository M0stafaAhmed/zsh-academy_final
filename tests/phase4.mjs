import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),css=read('style.css'),js=read('script.js'),appearance=read('app/appearance.js');
const {themeRadius,themeOrbitMarkup,resolveAcademyTheme,lessonMatches}=new Function(appearance+'\nreturn {themeRadius,themeOrbitMarkup,resolveAcademyTheme,lessonMatches}')();
for(const [w,h] of [[320,568],[390,844],[768,1024],[1366,720],[1920,1080]])for(const [x,y] of [[0,0],[w/2,h/2],[w,0],[0,h],[w,h]])for(const [cx,cy] of [[0,0],[w,0],[0,h],[w,h]])assert.ok(themeRadius(x,y,w,h)>=Math.hypot(cx-x,cy-y));
assert.ok(themeOrbitMarkup(20,30,'dark').includes('#72e0b7'));assert.ok(themeOrbitMarkup(20,30,'light').includes('#096b51'));
assert.equal(resolveAcademyTheme('light'),'light');assert.equal(resolveAcademyTheme('invalid'),'dark');
assert.equal(lessonMatches({title:'Shell Options',description:'Error handling',tags:['setopt'],sections:[{heading:'Scripting Options'}]},'shell error'),true);
assert.equal(lessonMatches({title:'Shell Options',description:'Error handling',tags:[],sections:[]},'unknown'),false);
for(const id of ['theme-toggle','search-dialog','search-trigger','back-to-top','sidebar','page-home','page-topic','quiz-modal'])assert.ok(html.includes('id="'+id+'"'));
for(const marker of ['academy-hero','metric-grid','lesson-workspace','lesson-outline','assessment-grid','prefers-reduced-motion','data-theme=light','theme-orbit-layer','view-transition-new(root)','view-transition-new(theme-orbit)','theme-radial-fallback'])assert.ok(css.includes(marker));
for(const marker of ['curriculum-section','assessments-section','practice-form','lesson-pagination','curriculum-review'])assert.ok(js.includes(marker));
assert.ok(html.includes('href="favicon.svg"'));assert.ok(read('build.mjs').includes("'favicon.svg'"));
assert.ok(appearance.includes("orbit.classList.add('theme-orbit-layer')"));assert.ok(appearance.includes('document.startViewTransition'));assert.ok(appearance.includes("pseudoElement:'::view-transition-new(root)'"));assert.ok(appearance.includes("pseudoElement:'::view-transition-new(theme-orbit)'"));assert.ok(appearance.includes('themeRadius(x,y,window.innerWidth,window.innerHeight)'));assert.ok(!css.includes('academy-reveal-day'));assert.ok(!css.includes('academy-reveal-night'));assert.ok(css.includes('::view-transition-image-pair(root){isolation:auto}'));assert.ok(css.includes('width:var(--rail-w)'));
console.log('PASS phase 4: radial reveal geometry, orbital overlay, fixed rail geometry, theme normalization, search, UI hooks and asset contracts.');

assert.ok(!js.includes("$('.rail-link,.academy-brand').forEach"));

const {rankPalette,paletteItems}=new Function(appearance+'\nreturn {rankPalette,paletteItems}')();
const idx=paletteItems([{id:'demo',title:'Arrays',description:'Parameters',level:2,tags:['array'],sections:[{heading:'Array indexing',body:'native shell'}]}]);
assert.equal(idx.length,6);assert.equal(rankPalette(idx,'indexing','section')[0].href,'#topic/demo/0');assert.equal(rankPalette(idx,'arrays','lesson')[0].href,'#topic/demo');assert.equal(rankPalette(idx,'absent').length,0);assert.ok(html.includes('id="level-selector"'));assert.ok(html.includes('role="combobox"'));assert.ok(js.includes('selectSidebarLevel'));

assert.ok(!html.includes('id="btn-hide-sidebar"'));assert.ok(html.indexOf('id="btn-pin-sidebar"')<html.indexOf('class="rail-nav"'));assert.ok(css.includes('flex:0 0 auto;min-height:64px'));assert.ok(appearance.includes('highlightPaletteText'));
