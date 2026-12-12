'use strict';
const THEME_KEY='zsh-academy-theme';
const THEME_DURATION=1180;
const THEME_WATCHDOG=3000;
const SIGNAL_POINTS=Object.freeze([[10,155],[68,155],[95,94],[140,94],[162,153],[204,58],[235,120],[285,120],[314,83],[350,83]].map(Object.freeze));
function signalPath(points=SIGNAL_POINTS){return points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');}
function signalEase(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
function signalFrame(origin,w,h,t){
 const extend=signalEase(t/.30),spread=signalEase((t-.30)/.52);
 const center=Math.max(h*.28,Math.min(h*.72,origin.reduce((s,p)=>s+p[1],0)/origin.length));
 const amplitude=Math.min(h*.38,240);
 const points=SIGNAL_POINTS.map(([x,y],i)=>[origin[i][0]+((x-10)/340*(w+4)-2-origin[i][0])*extend,origin[i][1]+(center+(y-110)/100*amplitude-origin[i][1])*extend]);
 const upper=points.map(([x,y])=>[x,y-2+(-3-y)*spread]);
 const lower=points.map(([x,y])=>[x,y+2+(h+3-y)*spread]);
 const opacity=1-signalEase((t-.82)/.18);
 // Keep the accepted geometry and duration. Only the fill blends before handoff.
 const fillOpacity=(.85-.15*signalEase((t-.55)/.27))*opacity;
 return {points,upper,lower,opacity,fillOpacity,covered:t>=.82};
}
function signalOrigin(w,h){
 const svg=document.querySelector('.signal-diagram'),rect=svg?.getBoundingClientRect(),matrix=svg?.getScreenCTM?.();
 if(matrix&&rect.width>0&&rect.height>0&&rect.top>=0&&rect.bottom<=h&&rect.left>=0&&rect.right<=w){
  return SIGNAL_POINTS.map(([x,y])=>{const q=new DOMPoint(x,y).matrixTransform(matrix);return [q.x,q.y];});
 }
 // A lesson or scrolled dashboard has no visible instrument. Launch the same waveform at centre.
 const width=Math.min(300,w*.65),height=Math.min(180,h*.35);
 return SIGNAL_POINTS.map(([x,y])=>[(w-width)/2+x/360*width,(h-height)/2+y/240*height]);
}
function resolveAcademyTheme(value){return value==='light'?'light':'dark';}
function lessonMatches(topic,query){const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);const text=[topic.title,topic.description,...topic.tags,...topic.sections.map(s=>s.heading)].join(' ').toLowerCase();return terms.every(t=>text.includes(t));}
function paletteItems(topics){
 const pages=[['Dashboard','#home'],['Curriculum','#curriculum'],['Assessments','#assessments'],['Progress','#progress'],['Certificate','#certificate']].map(([title,href])=>({title,href,kind:'page',context:'Workspace',keywords:title}));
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
  if((motion.matches&&!explicit)||document.hidden){apply(target,persist);return;}
  const w=innerWidth,h=innerHeight,origin=signalOrigin(w,h);
  const layer=document.createElementNS('http://www.w3.org/2000/svg','svg');
  layer.setAttribute('class','theme-wave');layer.setAttribute('aria-hidden','true');layer.setAttribute('focusable','false');layer.setAttribute('viewBox','0 0 '+w+' '+h);layer.setAttribute('preserveAspectRatio','none');layer.dataset.target=target;
  layer.innerHTML='<path class="wave-fill"/><path class="wave-edge wave-upper"/><path class="wave-edge wave-lower"/><path class="wave-core"/>';
  const fill=layer.querySelector('.wave-fill'),upper=layer.querySelector('.wave-upper'),lower=layer.querySelector('.wave-lower'),core=layer.querySelector('.wave-core');
  const job={target,persist,explicit,done:false,committed:false,frame:0,timer:0,finish:null};active=job;
  root.dataset.themeTransitioning='';toggle.setAttribute('aria-busy','true');
  function commit(){if(job.committed)return;job.committed=true;apply(target,persist);void getComputedStyle(root).color;}
  function finish(){
   if(active!==job||job.done)return;job.done=true;cancelAnimationFrame(job.frame);clearTimeout(job.timer);
   commit();layer.remove();delete root.dataset.themeTransitioning;toggle.removeAttribute('aria-busy');
   active=null;const next=queued;queued=null;if(next&&next.target!==root.dataset.theme)choose(next.target,next.persist,next.explicit);
  }
  function paint(t){
   const m=signalFrame(origin,w,h,t);
   fill.setAttribute('d',signalPath(m.upper)+' '+signalPath([...m.lower].reverse()).replace(/^M/,'L')+' Z');
   upper.setAttribute('d',signalPath(m.upper));lower.setAttribute('d',signalPath(m.lower));core.setAttribute('d',signalPath(m.points));core.style.opacity=String(1-signalEase((t-.25)/.25));
   fill.style.fillOpacity=String(m.fillOpacity);
   upper.style.opacity=String(m.opacity);lower.style.opacity=String(m.opacity);
   layer.dataset.stage=t<.30?'breakout':t<.82?'expanding':'settling';
   if(m.covered)commit();
  }
  job.finish=finish;paint(0);document.body.appendChild(layer);
  const started=performance.now();
  function tick(now){if(active!==job||job.done)return;const t=Math.max(0,Math.min(1,(now-started)/THEME_DURATION));paint(t);if(t>=1)finish();else job.frame=requestAnimationFrame(tick);}
  job.timer=setTimeout(finish,THEME_WATCHDOG);job.frame=requestAnimationFrame(tick);
 }
 toggle.addEventListener('click',()=>{const desired=queued?.target??active?.target??root.dataset.theme;choose(desired==='dark'?'light':'dark',true,true);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.finish();});
 motion.addEventListener?.('change',()=>{if(motion.matches&&active&&!active.explicit)active.finish();});
 window.addEventListener('resize',()=>active?.finish());
 window.addEventListener('storage',e=>{if(e.key===THEME_KEY)choose(e.newValue,false);});
 const dialog=document.getElementById('search-dialog'),input=document.getElementById('lesson-search'),results=document.getElementById('search-results'),trigger=document.getElementById('search-trigger'),count=document.getElementById('search-count');
 const items=paletteItems(TOPICS);let scope='all',matches=[],selected=0,returnFocus=null;
 function updateSelection(scroll=false){const nodes=[...results.querySelectorAll('[role=option]')];nodes.forEach((n,i)=>n.setAttribute('aria-selected',String(i===selected)));if(nodes[selected]){input.setAttribute('aria-activedescendant',nodes[selected].id);if(scroll)nodes[selected].scrollIntoView({block:'nearest'});}else input.removeAttribute('aria-activedescendant');}
 function renderSearch(){matches=rankPalette(items,input.value,scope);selected=0;count.textContent=(input.value.trim()?matches.length+' matches':'Quick navigation · '+matches.length+' destinations');results.innerHTML=matches.length?matches.map((t,i)=>'<div role="option" id="palette-option-'+i+'" data-index="'+i+'" class="search-result" aria-selected="false"><span class="palette-kind">'+({page:'◇',lesson:'›_',section:'#'}[t.kind])+'</span><div><b>' +highlightPaletteText(t.title,input.value)+'</b><small>' +highlightPaletteText(t.context,input.value)+'</small></div><span class="result-type">'+t.kind+'</span><span class="result-arrow">↗</span></div>').join(''):'<p class="palette-empty">No matching concepts. Try a shorter query or choose All.</p>';results.scrollTop=0;updateSelection();}
 function setScope(value){scope=value;dialog.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scope===scope)));renderSearch();}
 function openSearch(){if(dialog.open||document.getElementById('progress-dialog')?.open||document.getElementById('quiz-overlay').classList.contains('open'))return;returnFocus=document.activeElement;dialog.showModal();input.value='';setScope('all');input.focus();}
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
