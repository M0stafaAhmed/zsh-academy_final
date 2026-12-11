'use strict';
const THEME_KEY='zsh-academy-theme';
const THEME_DURATION=720;
function themeRadius(x,y,w,h){return Math.ceil(Math.hypot(Math.max(x,w-x),Math.max(y,h-y)))+4;}
// A falling, gently curved signal curtain for the night palette.
function nightCurtain(t){const v=Math.max(0,Math.min(1,t));const p=-18+140*v;const wave=[0,5,8,5,0,-5,-8,-5,0];return 'polygon(0% 0%,100% 0%,'+wave.map((offset,i)=>(100-i*12.5)+'% '+(p+offset*Math.sin(Math.PI*v))+'%').join(',')+')';}
function themeFrames(target,x,y,r){return target==='dark'?Array.from({length:17},(_,i)=>({offset:i/16,clipPath:nightCurtain(i/16)})):[{clipPath:'circle(18px at '+x+'px '+y+'px)'},{clipPath:'circle('+r+'px at '+x+'px '+y+'px)'}];}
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
function initAppearance(){
 const root=document.documentElement,toggle=document.getElementById('theme-toggle'),label=document.getElementById('theme-label');
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let busy=false,queued=null,active=null;
 function apply(target,persist=true){target=resolveAcademyTheme(target);root.dataset.theme=target;label.textContent=target==='dark'?'Light':'Dark';toggle.setAttribute('aria-label','Switch to '+label.textContent.toLowerCase()+' theme');const meta=document.getElementById('theme-meta');if(meta)meta.content=target==='dark'?'#0d1719':'#f4f5ef';if(persist)try{localStorage.setItem(THEME_KEY,target)}catch(e){}}
 apply(root.dataset.theme,false);
 function choose(target){
  if(busy){queued=target;return;}if(target===root.dataset.theme)return;
  if(reduced()||document.hidden){apply(target);return;}
  const rect=toggle.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2,r=themeRadius(x,y,window.innerWidth,window.innerHeight);
  const layer=document.createElement('div');layer.className='theme-signal';layer.dataset.target=target;layer.setAttribute('aria-hidden','true');layer.style.setProperty('--signal-x',x+'px');layer.style.setProperty('--signal-y',y+'px');layer.style.setProperty('--signal-r',r+'px');
  layer.innerHTML='<div class="signal-wash"></div><div class="signal-edge"></div><div class="signal-pulse"></div>';document.body.appendChild(layer);
  busy=true;toggle.setAttribute('aria-busy','true');root.dataset.themeTransitioning='';let committed=false,finished=false;
  const commit=()=>{if(!committed){committed=true;apply(target);layer.classList.add('signal-handoff');}};
  const finish=()=>{if(finished)return;finished=true;clearTimeout(handoff);clearTimeout(cleanup);commit();layer.remove();delete root.dataset.themeTransitioning;toggle.removeAttribute('aria-busy');busy=false;active=null;if(queued!==null){const q=queued;queued=null;if(q!==root.dataset.theme)choose(q);}};
  const handoff=setTimeout(commit,target==='light'?540:620),cleanup=setTimeout(finish,target==='light'?1040:1160);
  active=finish;
  layer.addEventListener('animationend',e=>{if(e.target===layer&&e.animationName==='signal-life')finish();});
 }
 toggle.addEventListener('click',()=>{if(!busy)choose(root.dataset.theme==='dark'?'light':'dark');});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.();});
 window.addEventListener('storage',e=>{if(e.key===THEME_KEY){if(busy)queued=resolveAcademyTheme(e.newValue);else apply(e.newValue,false);}});
 const dialog=document.getElementById('search-dialog'),input=document.getElementById('lesson-search'),results=document.getElementById('search-results'),trigger=document.getElementById('search-trigger'),count=document.getElementById('search-count');
 const items=paletteItems(TOPICS);let scope='all',matches=[],selected=0,returnFocus=null;
 function updateSelection(scroll=false){const nodes=[...results.querySelectorAll('[role=option]')];nodes.forEach((n,i)=>n.setAttribute('aria-selected',String(i===selected)));if(nodes[selected]){input.setAttribute('aria-activedescendant',nodes[selected].id);if(scroll)nodes[selected].scrollIntoView({block:'nearest'});}else input.removeAttribute('aria-activedescendant');}
 function renderSearch(){matches=rankPalette(items,input.value,scope);selected=0;count.textContent=(input.value.trim()?matches.length+' matches':'Quick navigation · '+matches.length+' destinations');results.innerHTML=matches.length?matches.map((t,i)=>'<div role="option" id="palette-option-'+i+'" data-index="'+i+'" class="search-result" aria-selected="false"><span class="palette-kind">'+({page:'◇',lesson:'›_',section:'#'}[t.kind])+'</span><div><b>'+escHtml(t.title)+'</b><small>'+escHtml(t.context)+'</small></div><span class="result-type">'+t.kind+'</span><span class="result-arrow">↗</span></div>').join(''):'<p class="palette-empty">No matching concepts. Try a shorter query or choose All.</p>';updateSelection();}
 function setScope(value){scope=value;dialog.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)));renderSearch();}
 function openSearch(){if(dialog.open||document.getElementById('quiz-overlay').classList.contains('open'))return;returnFocus=document.activeElement;dialog.showModal();input.value='';setScope('all');input.focus();}
 function chooseResult(index){const item=matches[index];if(!item)return;dialog.close();if(window.innerWidth<=700)setSidebarOpen(false);if(window.location.hash===item.href)applyRoute();else window.location.hash=item.href;document.getElementById('content').focus({preventScroll:true});returnFocus=null;}
 trigger.addEventListener('click',openSearch);document.getElementById('rail-search').addEventListener('click',openSearch);document.getElementById('search-close').addEventListener('click',()=>dialog.close());input.addEventListener('input',renderSearch);
 dialog.querySelectorAll('[data-scope]').forEach(b=>b.addEventListener('click',()=>{setScope(b.dataset.scope);input.focus();}));
 input.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(matches.length)selected=(selected+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;updateSelection(true);}else if(e.key==='Enter'){e.preventDefault();chooseResult(selected);}});
 results.addEventListener('pointerdown',e=>{if(e.target.closest('[data-index]'))e.preventDefault();});
 results.addEventListener('click',e=>{const row=e.target.closest('[data-index]');if(row)chooseResult(Number(row.dataset.index));});
 dialog.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus();returnFocus=null;});
 document.addEventListener('keydown',e=>{const command=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k';const slash=e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||'')&&!e.target?.isContentEditable;if((command||slash)&&!dialog.open){e.preventDefault();openSearch();}});
 document.querySelector('.skip-link').addEventListener('click',e=>{e.preventDefault();const main=document.getElementById('content');main.focus();main.scrollIntoView({block:'start'});});
 const top=document.getElementById('back-to-top');function updateTop(){top.hidden=window.scrollY<360;}window.addEventListener('scroll',updateTop,{passive:true});updateTop();top.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'}));
}
