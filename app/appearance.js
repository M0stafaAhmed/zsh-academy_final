'use strict';
const THEME_KEY='zsh-academy-theme';
const THEME_DURATION=820;
const THEME_WATCHDOG=3000;
function themeRadius(x,y,w,h){return Math.ceil(Math.hypot(Math.max(x,w-x),Math.max(y,h-y)))+24;}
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
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,queued=null;
 function apply(target,persist=true){target=resolveAcademyTheme(target);root.dataset.theme=target;label.textContent=target==='dark'?'Light':'Dark';toggle.setAttribute('aria-label','Switch to '+label.textContent.toLowerCase()+' theme');const meta=document.getElementById('theme-meta');if(meta)meta.content=target==='dark'?'#0d1719':'#f4f5ef';if(persist)try{localStorage.setItem(THEME_KEY,target)}catch(e){}}
 apply(root.dataset.theme,false);
 function choose(target,persist=true,explicit=false){
  target=resolveAcademyTheme(target);
  if(active){queued={target,persist,explicit};return;}
  if(target===root.dataset.theme)return;
  // The theme button is an intentional action: animate it even when ambient motion is reduced.
  // Background synchronization respects the system preference. Missing native support switches directly.
  if((motion.matches&&!explicit)||document.hidden||typeof document.startViewTransition!=='function'){apply(target,persist);return;}
  const rect=toggle.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  const job={target,persist,explicit,done:false,view:null,timer:0,finish:null};active=job;
  root.style.setProperty('--theme-origin-x',x+'px');root.style.setProperty('--theme-origin-y',y+'px');root.style.setProperty('--theme-radius',themeRadius(x,y,innerWidth,innerHeight)+'px');
  root.style.setProperty('--theme-duration',THEME_DURATION+'ms');
  root.dataset.themeTransitioning='';toggle.setAttribute('aria-busy','true');
  const live=()=>active===job&&!job.done;
  function finish(interrupted=false){
   if(!live())return;job.done=true;clearTimeout(job.timer);
   if(interrupted)try{job.view?.skipTransition()}catch(e){}
   // Apply while descendant transitions are still disabled; flush before removing the guard.
   apply(job.target,job.persist);void getComputedStyle(root).color;
   delete root.dataset.themeTransitioning;toggle.removeAttribute('aria-busy');
   for(const prop of ['--theme-origin-x','--theme-origin-y','--theme-radius','--theme-duration'])root.style.removeProperty(prop);
   active=null;const next=queued;queued=null;if(next&&next.target!==root.dataset.theme)choose(next.target,next.persist,next.explicit);
  }
  job.finish=finish;job.timer=setTimeout(()=>finish(true),THEME_WATCHDOG);
  try{
   job.view=document.startViewTransition(()=>{if(live()){apply(job.target,false);void getComputedStyle(root).color;}});
   // The sole visual animation is defined in CSS before the snapshots exist.
   // A rejected ready promise must never restart an old request or flash back to its source palette.
   job.view.ready.catch(()=>finish(true));
   job.view.finished.then(()=>finish(),()=>finish(true));
  }catch(e){finish(true);}
 }
 toggle.addEventListener('click',()=>{const desired=queued?.target??active?.target??root.dataset.theme;choose(desired==='dark'?'light':'dark',true,true);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.finish(true);});
 motion.addEventListener?.('change',()=>{if(motion.matches&&active&&!active.explicit)active.finish(true);});
 window.addEventListener('resize',()=>active?.finish(true));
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
 const top=document.getElementById('back-to-top');function updateTop(){top.hidden=window.scrollY<360;}window.addEventListener('scroll',updateTop,{passive:true});updateTop();top.addEventListener('click',()=>window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'}));
}
