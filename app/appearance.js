'use strict';
const THEME_KEY='zsh-academy-theme';
const THEME_DURATION=780;
const SHUTTER_DURATION=250;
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
 let active=null,activeTarget=null,queued=null;
 function apply(target,persist=true){target=resolveAcademyTheme(target);root.dataset.theme=target;label.textContent=target==='dark'?'Light':'Dark';toggle.setAttribute('aria-label','Switch to '+label.textContent.toLowerCase()+' theme');const meta=document.getElementById('theme-meta');if(meta)meta.content=target==='dark'?'#0d1719':'#f4f5ef';if(persist)try{localStorage.setItem(THEME_KEY,target)}catch(e){}}
 apply(root.dataset.theme,false);
 function choose(target,persist=true){
  target=resolveAcademyTheme(target);
  if(active){queued={target,persist};return;}
  if(target===root.dataset.theme)return;
  if(reduced()||document.hidden){apply(target,persist);return;}
  const previous=root.dataset.theme;
  let done=false,view=null,shutter=null,timer=0;
  activeTarget=target;toggle.setAttribute('aria-busy','true');
  root.dataset.themeSweep=target;
  function finish(){
   if(done)return;done=true;clearTimeout(timer);
   if(view){try{view.skipTransition();}catch(e){}}
   shutter?.remove();apply(target,persist);delete root.dataset.themeSweep;
   toggle.removeAttribute('aria-busy');active=null;activeTarget=null;
   const q=queued;queued=null;if(q&&q.target!==root.dataset.theme)choose(q.target,q.persist);
  }
  active=finish;timer=setTimeout(finish,2400);
  async function fallback(){
   if(done)return;
   delete root.dataset.themeSweep;
   // Cover the entire viewport before the palette changes. No mixed-palette text.
   shutter=document.createElement('div');shutter.className='theme-shutter';shutter.dataset.target=target;shutter.setAttribute('aria-hidden','true');
   shutter.innerHTML='<div class="shutter-blade shutter-left"></div><div class="shutter-blade shutter-right"></div><div class="shutter-seam"></div>';
   document.body.appendChild(shutter);
   const blades=[...shutter.querySelectorAll('.shutter-blade')];
   if(!blades.every(el=>typeof el.animate==='function')){finish();return;}
   function move(closing){
    return Promise.all(blades.map((el,i)=>{const out='translateX('+(i===0?'-101%':'101%')+')',inside='translateX(0)';return el.animate([{transform:closing?out:inside},{transform:closing?inside:out}],{duration:SHUTTER_DURATION,easing:'cubic-bezier(.3,.05,.25,1)',fill:'forwards'}).finished;}));
   }
   try{await move(true);if(done)return;shutter.dataset.covered='true';apply(target,persist);await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));if(done)return;await move(false);}catch(e){}finally{finish();}
  }
  async function run(){
   if(typeof document.startViewTransition!=='function'||!window.CSS?.supports('selector(::view-transition-new(root))')){await fallback();return;}
   try{
    view=document.startViewTransition(()=>{if(!done)apply(target,false);});
    await view.ready;await view.finished;finish();
   }catch(e){
    // A rejected native transition is not a successful animation. Restore the source theme and use the shutter.
    try{view?.skipTransition();await view?.updateCallbackDone;}catch(_){}
    view=null;if(done)return;apply(previous,false);await fallback();
   }
  }
  void run();
 }
 toggle.addEventListener('click',()=>{const desired=queued?.target??activeTarget??root.dataset.theme;choose(desired==='dark'?'light':'dark');});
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
