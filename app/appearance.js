'use strict';
const THEME_KEY='zsh-academy-theme';
const THEME_DURATION=900;
const THEME_WATCHDOG=2600;
function themeRadius(x,y,w,h){return Math.ceil(Math.hypot(Math.max(x,w-x),Math.max(y,h-y)))+8;}
function themeOrbitMarkup(x,y,target){
 const color=target==='dark'?'#72e0b7':'#096b51',soft=target==='dark'?'#d2fff0':'#a9d2bf';
 const points=Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,r=i%2?48:58,px=Number((x+Math.cos(a)*r).toFixed(2)),py=Number((y+Math.sin(a)*r).toFixed(2)),size=i%2?2.4:3.2;return '<circle cx="'+px+'" cy="'+py+'" r="'+size+'" fill="'+soft+'" opacity=".9"/>';}).join('');
 return '<circle cx="'+x+'" cy="'+y+'" r="23" fill="none" stroke="'+color+'" stroke-width="1.6" opacity=".9"/><circle cx="'+x+'" cy="'+y+'" r="41" fill="none" stroke="'+color+'" stroke-width="1.1" stroke-dasharray="2.5 7" opacity=".62"/><circle cx="'+x+'" cy="'+y+'" r="62" fill="none" stroke="'+soft+'" stroke-width="1" stroke-dasharray="1 10" opacity=".42"/><path d="M'+(x-34)+' '+y+'H'+(x-26)+' M'+(x+26)+' '+y+'H'+(x+34)+' M'+x+' '+(y-34)+'V'+(y-26)+' M'+x+' '+(y+26)+'V'+(y+34)+'" fill="none" stroke="'+color+'" stroke-width="1.4" opacity=".55"/>'+points;
}
function resolveAcademyTheme(value){return value==='light'?'light':'dark';}
function lessonMatches(topic,query){const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);const text=[topic.title,topic.description,...topic.tags,...topic.sections.map(s=>s.heading)].join(' ').toLowerCase();return terms.every(t=>text.includes(t));}
function paletteItems(topics){
 const pages=[['Dashboard','#home'],['Curriculum','#curriculum'],['Assessments','#assessments'],['Certificate','#certificate']].map(([title,href])=>({title,href,kind:'page',context:'Workspace',keywords:title}));
 return pages.concat(topics.flatMap(t=>[{title:t.title,href:'#topic/'+t.id,kind:'lesson',context:'Level '+t.level+' · '+t.description,keywords:[...t.tags,t.description,...t.sections.map(s=>s.heading)].join(' ')},...t.sections.map((s,i)=>({title:s.heading,href:'#topic/'+t.id+'/'+i,kind:'section',context:'Level '+t.level+' · '+t.title,keywords:[t.title,...t.tags,s.body||''].join(' ')}))]));
}
function rankPalette(items,query,scope='all'){
 const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 return items.filter(x=>scope==='all'||x.kind===scope).map(x=>{const title=x.title.toLowerCase(),all=(x.title+' '+x.context+' '+x.keywords).toLowerCase();if(!terms.every(t=>all.includes(t)))return null;return {item:x,score:terms.reduce((n,t)=>n+(title===t?20:title.startsWith(t)?10:title.includes(t)?5:1),0)};}).filter(Boolean).sort((a,b)=>b.score-a.score).map(x=>x.item);
}
function highlightPaletteText(value,query){
 const raw=String(value),terms=[...new Set(query.toLowerCase().trim().split(/\s+/).filter(Boolean))].sort((a,b)=>b.length-a.length);
 const lower=raw.toLowerCase();let out='',i=0;
 while(i<raw.length){const match=terms.find(t=>lower.startsWith(t,i));if(match){out+='<mark>'+escHtml(raw.slice(i,i+match.length))+'</mark>';i+=match.length;}else{out+=escHtml(raw[i]);i++;}}
 return out;
}
function initAppearance(){
 const root=document.documentElement,toggle=document.getElementById('theme-toggle'),label=document.getElementById('theme-label');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>motion.matches;
 const orbit=document.createElementNS('http://www.w3.org/2000/svg','svg');
 orbit.id='theme-orbit-layer';orbit.classList.add('theme-orbit-layer');orbit.setAttribute('aria-hidden','true');orbit.setAttribute('focusable','false');orbit.setAttribute('preserveAspectRatio','none');orbit.style.viewTransitionName='none';orbit.style.visibility='hidden';document.body.appendChild(orbit);
 let active=null,activeTarget=null,queued=null;
 function apply(target,persist=true){target=resolveAcademyTheme(target);root.dataset.theme=target;label.textContent=target==='dark'?'Light':'Dark';toggle.setAttribute('aria-label','Switch to '+label.textContent.toLowerCase()+' theme');const meta=document.getElementById('theme-meta');if(meta)meta.content=target==='dark'?'#0d1719':'#f4f5ef';if(persist)try{localStorage.setItem(THEME_KEY,target)}catch(e){}}
 apply(root.dataset.theme,false);
 function choose(target,persist=true){
  target=resolveAcademyTheme(target);
  if(active){queued={target,persist};return;}
  if(target===root.dataset.theme)return;
  if(reduced()||document.hidden){apply(target,persist);return;}
  const previous=root.dataset.theme,box=toggle.getBoundingClientRect(),x=Number((box.left+box.width/2).toFixed(2)),y=Number((box.top+box.height/2).toFixed(2));
  const radius=themeRadius(x,y,window.innerWidth,window.innerHeight),initial=Math.max(18,Math.ceil(Math.hypot(box.width,box.height)/2));
  const small='circle('+initial+'px at '+x+'px '+y+'px)',large='circle('+radius+'px at '+x+'px '+y+'px)',easing='cubic-bezier(.42,0,.58,1)';
  let done=false,view=null,reveal=null,ornament=null,fallbackLayer=null,timer=0,nativeFinished=false;
  activeTarget=target;toggle.setAttribute('aria-busy','true');toggle.setAttribute('data-reveal-suppressed','');
  root.dataset.themeTransitioning='';root.dataset.themeTarget=target;
  root.style.setProperty('--theme-origin-x',x+'px');root.style.setProperty('--theme-origin-y',y+'px');
  function finish(){
   if(done)return;done=true;clearTimeout(timer);
   if(view&&!nativeFinished){try{view.skipTransition()}catch(e){}}
   if(reveal&&reveal.playState!=='finished')try{reveal.cancel()}catch(e){}
   if(ornament&&ornament.playState!=='finished')try{ornament.cancel()}catch(e){}
   fallbackLayer?.remove();orbit.style.viewTransitionName='none';orbit.style.visibility='hidden';orbit.innerHTML='';
   delete root.dataset.themeTransitioning;delete root.dataset.themeTarget;
   root.style.removeProperty('--theme-origin-x');root.style.removeProperty('--theme-origin-y');
   apply(target,persist);toggle.removeAttribute('aria-busy');
   if(!toggle.matches(':hover')&&!toggle.matches(':focus-visible'))toggle.removeAttribute('data-reveal-suppressed');
   active=null;activeTarget=null;const next=queued;queued=null;if(next&&next.target!==root.dataset.theme)choose(next.target,next.persist);
  }
  active=finish;timer=setTimeout(finish,THEME_WATCHDOG);
  async function fallback(){
   if(done)return;
   try{if(view&&!nativeFinished){view.skipTransition();await view.updateCallbackDone;}}catch(e){}
   if(done)return;
   apply(previous,false);orbit.style.viewTransitionName='none';orbit.style.visibility='hidden';orbit.innerHTML='';
   fallbackLayer=document.createElement('div');fallbackLayer.className='theme-radial-fallback';fallbackLayer.dataset.target=target;
   fallbackLayer.style.setProperty('--theme-origin-x',x+'px');fallbackLayer.style.setProperty('--theme-origin-y',y+'px');document.body.appendChild(fallbackLayer);
   if(typeof fallbackLayer.animate!=='function'){finish();return;}
   try{
    const cover=fallbackLayer.animate([{clipPath:small},{clipPath:large}],{duration:THEME_DURATION/2,easing,fill:'forwards'});
    await cover.finished;if(done)return;apply(target,false);
    const revealNew=fallbackLayer.animate([{clipPath:large},{clipPath:small}],{duration:THEME_DURATION/2,easing,fill:'forwards'});
    await revealNew.finished;
   }catch(e){}finally{if(!done)finish();}
  }
  async function runNative(){
   if(typeof document.startViewTransition!=='function'||!window.CSS?.supports('selector(::view-transition-new(root))'))throw new Error('Native view transitions unavailable');
   view=document.startViewTransition(()=>{
    apply(target,false);orbit.setAttribute('viewBox','0 0 '+window.innerWidth+' '+window.innerHeight);orbit.setAttribute('width',String(window.innerWidth));orbit.setAttribute('height',String(window.innerHeight));
    orbit.innerHTML=themeOrbitMarkup(x,y,target);orbit.style.visibility='visible';orbit.style.viewTransitionName='theme-orbit';
   });
   await view.ready;if(done)return;
   reveal=root.animate({clipPath:[small,large]},{duration:THEME_DURATION,easing,fill:'both',pseudoElement:'::view-transition-new(root)'});
   ornament=root.animate({opacity:[.92,0],transform:['rotate(-8deg) scale(.88)','rotate(12deg) scale(1.2)']},{duration:THEME_DURATION,easing,fill:'both',pseudoElement:'::view-transition-new(theme-orbit)'});
   await Promise.all([reveal.finished,ornament.finished,view.finished]);nativeFinished=true;if(!done)finish();
  }
  void runNative().catch(async error=>{
   if(done)return;
   try{if(view){view.skipTransition();await view.updateCallbackDone;}}catch(e){}
   if(done)return;apply(previous,false);await fallback();
  });
 }
 toggle.addEventListener('click',()=>{const desired=queued?.target??activeTarget??root.dataset.theme;choose(desired==='dark'?'light':'dark');});
 toggle.addEventListener('pointerleave',()=>{if(!active)toggle.removeAttribute('data-reveal-suppressed')});
 toggle.addEventListener('blur',()=>{if(!active)toggle.removeAttribute('data-reveal-suppressed')});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.();});
 motion.addEventListener?.('change',()=>{if(reduced())active?.();});
 window.addEventListener('storage',e=>{if(e.key===THEME_KEY)choose(e.newValue,false);});
 const dialog=document.getElementById('search-dialog'),input=document.getElementById('lesson-search'),results=document.getElementById('search-results'),trigger=document.getElementById('search-trigger'),count=document.getElementById('search-count');
 const items=paletteItems(TOPICS);let scope='all',matches=[],selected=0,returnFocus=null;
 function updateSelection(scroll=false){const nodes=[...results.querySelectorAll('[role=option]')];nodes.forEach((n,i)=>n.setAttribute('aria-selected',String(i===selected)));if(nodes[selected]){input.setAttribute('aria-activedescendant',nodes[selected].id);if(scroll)nodes[selected].scrollIntoView({block:'nearest'});}else input.removeAttribute('aria-activedescendant');}
 function renderSearch(){matches=rankPalette(items,input.value,scope);selected=0;count.textContent=(input.value.trim()?matches.length+' matches':'Quick navigation · '+matches.length+' destinations');results.innerHTML=matches.length?matches.map((t,i)=>'<div role="option" id="palette-option-'+i+'" data-index="'+i+'" class="search-result" aria-selected="false"><span class="palette-kind">'+({page:'◇',lesson:'›_',section:'#'}[t.kind])+'</span><div><b>' +highlightPaletteText(t.title,input.value)+'</b><small>' +highlightPaletteText(t.context,input.value)+'</small></div><span class="result-type">'+t.kind+'</span><span class="result-arrow">↗</span></div>').join(''):'<p class="palette-empty">No matching concepts. Try a shorter query or choose All.</p>';results.scrollTop=0;updateSelection();}
 function setScope(value){scope=value;dialog.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)));renderSearch();}
 function openSearch(){if(dialog.open||document.getElementById('quiz-overlay').classList.contains('open'))return;returnFocus=document.activeElement;dialog.showModal();input.value='';setScope('all');input.focus();}
 function chooseResult(index){const item=matches[index];if(!item)return;dialog.close();if(window.innerWidth<=700)setSidebarOpen(false);if(window.location.hash===item.href)applyRoute();else window.location.hash=item.href;document.getElementById('content').focus({preventScroll:true});returnFocus=null;}
 trigger.addEventListener('click',openSearch);document.getElementById('rail-search').addEventListener('click',openSearch);document.getElementById('search-close').addEventListener('click',()=>dialog.close());input.addEventListener('input',renderSearch);
 dialog.querySelectorAll('[data-scope]').forEach(b=>b.addEventListener('click',()=>{setScope(b.dataset.scope);input.focus();}));
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(matches.length)selected=(selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;updateSelection(true);}else if(e.key==='Enter'){e.preventDefault();chooseResult(selected);}});
 results.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const row=e.target.closest('[data-index]');if(row&&Number(row.dataset.index)!==selected){selected=Number(row.dataset.index);updateSelection();}});
 results.addEventListener('pointerdown',e=>{if(e.target.closest('[data-index]'))e.preventDefault();});
 results.addEventListener('click',e=>{const row=e.target.closest('[data-index]');if(row)chooseResult(Number(row.dataset.index));});
 dialog.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus();returnFocus=null;});
 document.addEventListener('keydown',e=>{const command=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k';const slash=e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')&&!e.target?.isContentEditable;if((command||slash)&&!dialog.open){e.preventDefault();openSearch();}});
 document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();const main=document.getElementById('content');main.focus();main.scrollIntoView({block:'start'});});
 const top=document.getElementById('back-to-top');function updateTop(){top.hidden=window.scrollY<360;}window.addEventListener('scroll',updateTop,{passive:true});updateTop();top.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'}));
}
