'use strict';
const THEME_KEY='zsh-academy-theme';
const THEME_DURATION=720;
function themeRadius(x,y,w,h){return Math.ceil(Math.hypot(Math.max(x,w-x),Math.max(y,h-y)))+4;}
// A falling, gently curved signal curtain for the night palette.
function nightCurtain(t){const v=Math.max(0,Math.min(1,t));const p=-18+140*v;const wave=[0,5,8,5,0,-5,-8,-5,0];return 'polygon(0% 0%,100% 0%,'+wave.map((offset,i)=>(100-i*12.5)+'% '+(p+offset*Math.sin(Math.PI*v))+'%').join(',')+')';}
function themeFrames(target,x,y,r){return target==='dark'?Array.from({length:17},(_,i)=>({offset:i/16,clipPath:nightCurtain(i/16)})):[{clipPath:'circle(18px at '+x+'px '+y+'px)'},{clipPath:'circle('+r+'px at '+x+'px '+y+'px)'}];}
function resolveAcademyTheme(value){return value==='light'?'light':'dark';}
function lessonMatches(topic,query){const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);const text=[topic.title,topic.description,...topic.tags,...topic.sections.map(s=>s.heading)].join(' ').toLowerCase();return terms.every(t=>text.includes(t));}
function initAppearance(){
 const root=document.documentElement,toggle=document.getElementById('theme-toggle'),label=document.getElementById('theme-label');
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let busy=false,queued=null;
 function apply(target,persist=true){target=resolveAcademyTheme(target);root.dataset.theme=target;label.textContent=target==='dark'?'Light':'Dark';toggle.setAttribute('aria-label','Switch to '+label.textContent.toLowerCase()+' theme');const meta=document.getElementById('theme-meta');if(meta)meta.content=target==='dark'?'#0d1719':'#f4f5ef';if(persist)try{localStorage.setItem(THEME_KEY,target)}catch(e){}}
 apply(root.dataset.theme,false);
 async function choose(target){
  if(busy){queued=target;return;}if(target===root.dataset.theme)return;
  if(reduced()||document.hidden){apply(target);return;}
  const rect=toggle.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2,r=themeRadius(x,y,innerWidth,innerHeight);
  busy=true;toggle.setAttribute('aria-busy','true');root.dataset.themeTransitioning='';root.style.setProperty('--signal-x',x+'px');root.style.setProperty('--signal-y',y+'px');root.style.setProperty('--signal-r',r+'px');
  let transition=null,layer=null;
  try{
   if(typeof document.startViewTransition==='function'&&typeof root.animate==='function'){
    transition=document.startViewTransition(()=>apply(target));
    await transition.ready;
    const animation=root.animate(themeFrames(target,x,y,r),{duration:target==='dark'?850:THEME_DURATION,easing:'cubic-bezier(.2,.72,.16,1)',fill:'both',pseudoElement:'::view-transition-new(root)'});
    await animation.finished;await transition.finished;
   }else{
    layer=document.createElement('div');layer.className='signal-fallback';layer.dataset.target=target;layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);
    if(typeof layer.animate==='function'){const a=layer.animate(themeFrames(target,x,y,r),{duration:350,easing:'ease-in-out',fill:'forwards'});await a.finished;}
    apply(target);if(typeof layer.animate==='function')await layer.animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).finished;
   }
  }catch(e){try{transition?.skipTransition();}catch(_){}apply(target);}
  finally{layer?.remove();delete root.dataset.themeTransitioning;toggle.removeAttribute('aria-busy');busy=false;if(queued!==null){const q=queued;queued=null;if(q!==root.dataset.theme)void choose(q);}}
 }
 toggle.addEventListener('click',()=>{if(!busy)void choose(root.dataset.theme==='dark'?'light':'dark');});
 window.addEventListener('storage',e=>{if(e.key===THEME_KEY){if(busy)queued=resolveAcademyTheme(e.newValue);else apply(e.newValue,false);}});
 const dialog=document.getElementById('search-dialog'),input=document.getElementById('lesson-search'),results=document.getElementById('search-results'),trigger=document.getElementById('search-trigger');
 function renderSearch(){const matches=TOPICS.filter(t=>lessonMatches(t,input.value));results.innerHTML=matches.length?matches.map(t=>'<a class="search-result" href="#topic/'+t.id+'"><span>L'+t.level+'</span><b>'+escHtml(t.title)+'</b></a>').join(''):'<p>No matching lessons.</p>';}
 function openSearch(){if(dialog.open||document.getElementById('quiz-overlay').classList.contains('open'))return;dialog.showModal();input.value='';renderSearch();input.focus();}
 trigger.addEventListener('click',openSearch);document.getElementById('search-close').addEventListener('click',()=>dialog.close());input.addEventListener('input',renderSearch);results.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close();});
 dialog.addEventListener('close',()=>trigger.focus());
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')&&!e.target?.isContentEditable&&!dialog.open){e.preventDefault();openSearch();}});
 document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();const main=document.getElementById('content');main.focus();main.scrollIntoView({block:'start'});});
 const top=document.getElementById('back-to-top');function updateTop(){top.hidden=window.scrollY<360;}window.addEventListener('scroll',updateTop,{passive:true});updateTop();top.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'}));
}
