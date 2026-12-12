'use strict';
/* ── Helpers ─────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};

/* ── Sidebar rendering ───────────────────────────────── */
let selectedSidebarLevel=0;
function selectSidebarLevel(id){
 if(!validLevel(id))return;
 selectedSidebarLevel=id;
 const lvl=LEVELS.find(l=>l.id===id),topics=TOPICS.filter(t=>t.level===id);
 $('#active-level-title').textContent=lvl.label;
 $('#active-level-progress').textContent=topics.filter(t=>LEARNING.completed.includes(t.id)).length+' / '+topics.length+' lessons complete';
 $$('#level-selector button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.level)===id)));
 $$('#sb-nav .level-group').forEach(g=>{g.hidden=Number(g.dataset.level)!==id;});
}
function buildSidebar(){
 const nav=$('#sb-nav'),selector=$('#level-selector');nav.innerHTML='';selector.innerHTML='';
 LEVELS.forEach(lvl=>{
   const choice=el('button','level-choice');choice.type='button';choice.dataset.level=lvl.id;choice.textContent='0'+lvl.id;choice.title=lvl.label;choice.setAttribute('aria-label','Level '+lvl.id+': '+lvl.label);choice.addEventListener('click',()=>selectSidebarLevel(lvl.id));selector.appendChild(choice);
   const group=el('section','level-group open');group.dataset.level=lvl.id;
   const topics=TOPICS.filter(t=>t.level===lvl.id),topicList=el('div','level-topics');
   topics.forEach((t,i)=>{
     const link=el('a','topic-link');link.href='#topic/'+t.id;link.dataset.topicId=t.id;
     link.innerHTML='<span class="lesson-number">'+String(i+1).padStart(2,'0')+'</span><span class="sidebar-topic-text"><b>'+escHtml(t.title)+'</b><small>'+t.sections.length+' sections</small></span><span class="sidebar-topic-state" aria-hidden="true">'+(LEARNING.completed.includes(t.id)?'✓':'○')+'</span>';
     link.addEventListener('click',()=>{if(window.innerWidth<=700)setSidebarOpen(false);});topicList.appendChild(link);
   });
   group.appendChild(topicList);
   const actions=el('div','level-actions'),assess=el('button','sidebar-assess','Start level assessment <span>→</span>');assess.type='button';assess.addEventListener('click',()=>{if(window.innerWidth<=700)setSidebarOpen(false);openQuiz(lvl.id);});actions.appendChild(assess);
   const done=el('button','btn-complete');done.type='button';actions.appendChild(done);group.appendChild(actions);nav.appendChild(group);
 });
 selectSidebarLevel(TOPICS.find(t=>t.id===resumeTopic())?.level??0);
}

function updateSidebarProgress() {
  const pct = getTotalProgress();
  const circumference = 220;
  const offset = circumference - (circumference * pct / 100);

  $('#ring-fill').style.strokeDashoffset = offset;

  // Color ring based on progress
  const color = pct === 100 ? 'var(--accent-orange)' : 'var(--accent)';
  $('#ring-fill').style.stroke = color;

  $('#ring-pct').textContent = pct + '%';
  $('#ring-bar-fill').style.width = pct + '%';
  $('#ring-label').innerHTML = `${STATE.completedLevels.size} of 7 levels<br>complete`;

  // Update level group done states
  $$('.level-group').forEach(grp => {
    const lvl = parseInt(grp.dataset.level);
    grp.classList.toggle('done', isLevelComplete(lvl));
    const btn = grp.querySelector('.btn-complete');
    if (btn) {
      const done = isLevelComplete(lvl);
      const quizOk = isLevelQuizPassed(lvl);
      btn.className = `btn-complete${done ? ' done' : ''}${!done && !quizOk ? ' locked' : ''}`;
      btn.disabled = done || !quizOk;
      if (done) {
        btn.innerHTML = '✓ Level Complete';
        btn.onclick = null;
      } else if (!quizOk) {
        btn.innerHTML = '🔒 Pass quiz to unlock';
        btn.onclick = null;
      } else {
        btn.innerHTML = '⬛ Mark Level Complete';
        btn.onclick = () => markLevelComplete(lvl);
      }
    }
  });

  // Active topic links
  $$('.topic-link').forEach(link => {
    const isActive = link.dataset.topicId === STATE.currentTopic;
    link.classList.toggle('active', isActive);
    if (isActive) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
    if (isActive) {
      const topicData = TOPICS.find(t => t.id === link.dataset.topicId);
      link.style.borderLeftColor = topicData ? BRANCHES[topicData.branch].color : 'transparent';
    } else {
      link.style.borderLeftColor = 'transparent';
    }
  });

  $('#sidebar-lesson-count').textContent=LEARNING.completed.length+' / '+TOPICS.length+' lessons complete';
  $('#sidebar-resume').href='#topic/'+resumeTopic();
  $$('.sidebar-topic-state').forEach(n=>{n.textContent=LEARNING.completed.includes(n.closest('.topic-link').dataset.topicId)?'✓':'○';});
  $$('#level-selector button').forEach(n=>n.classList.toggle('level-done',isLevelComplete(Number(n.dataset.level))));
  selectSidebarLevel(selectedSidebarLevel);
  // Certificate link in sidebar
  const certLink = $('#cert-sb-link');
  if (certLink) {
    certLink.classList.toggle('unlocked', pct === 100);
    certLink.title = pct < 100 ? `Complete all levels to unlock (${pct}% done)` : 'View your certificate!';
  }
}

/* ── Sidebar pin/hide ────────────────────────────────── */
function setSidebarPinned(pinned) {
  STATE.sidebarPinned = pinned;
  if(window.innerWidth>700)try{localStorage.setItem('zsh-sidebar-expanded',String(pinned))}catch(e){}
  const button = $('#btn-pin-sidebar');
  $('#sidebar').classList.toggle('collapsed', !pinned);
  $('#workbench-panel').inert=!pinned;
  const mobile=window.innerWidth<=700;
  button.title=mobile?'Dismiss navigation':pinned?'Collapse curriculum panel':'Expand curriculum panel';
  button.setAttribute('aria-expanded',String(pinned));
  button.classList.toggle('active',pinned);
  button.setAttribute('aria-pressed',String(pinned));
  button.setAttribute('aria-label',mobile?'Dismiss navigation':pinned?'Collapse curriculum panel':'Expand curriculum panel');
}
function setSidebarOpen(open) {
  const sidebar = $('#sidebar'), button = $('#sidebar-open-btn');
  const mobile = window.innerWidth <= 700;
  if(!mobile)open=true;
  STATE.sidebarVisible = open;
  sidebar.inert=!open;
  document.body.classList.toggle('mobile-nav-open',mobile&&open);
  sidebar.classList.toggle('hidden',!open && !mobile);
  sidebar.classList.toggle('mobile-open',open && mobile);
  document.body.classList.toggle('sidebar-hidden',!open && !mobile);
  button.style.display = open && !mobile ? 'none' : 'flex';
  button.setAttribute('aria-expanded',String(open));
}
function initSidebarControls() {
  $('#btn-pin-sidebar').addEventListener('click', () => {if(window.innerWidth<=700){setSidebarOpen(false);$('#sidebar-open-btn').focus();}else setSidebarPinned(!STATE.sidebarPinned);});
  $('#sidebar-open-btn').addEventListener('click', () => setSidebarOpen(!STATE.sidebarVisible));
  document.querySelectorAll('.rail-link,.academy-brand,.resume-side').forEach(a=>a.addEventListener('click',()=>{if(window.innerWidth<=700)setSidebarOpen(false);}));
  const mobile = window.matchMedia('(max-width: 700px)');
  function restorePanel(){let expanded=true;try{expanded=localStorage.getItem('zsh-sidebar-expanded')!=='false'}catch(e){}setSidebarPinned(mobile.matches||expanded);setSidebarOpen(!mobile.matches);}
  restorePanel();mobile.addEventListener('change',restorePanel);
}
function setPageClass(page) {
  document.body.classList.remove('show-topic','show-certificate','show-progress','cert-unlocked');
  if (page) document.body.classList.add(page);
}
function navigateTo(hash) {
  if (window.location.hash !== hash) window.location.hash = hash;
}
function applyRoute() {
  const hash = window.location.hash;
  if (hash === '#progress') showProgress();
  else if (hash === '#certificate') showCertificate(false);
  else if (hash.startsWith('#topic/')) {
    const [id,section]=hash.slice(7).split('/');
    if (TOPICS.some(t=>t.id===id)) {showTopic(id,false);if(/^\d+$/.test(section||''))document.getElementById('lesson-section-'+section)?.scrollIntoView({block:'start'});}
    else showHome(false);
  } else if (hash==='#curriculum'||hash==='#assessments') {
    showHome(false);
    document.getElementById(hash.slice(1)+'-section')?.scrollIntoView({block:'start'});
  } else showHome(false);
  document.querySelectorAll('.rail-link').forEach(a=>{const active=a.getAttribute('href')===(hash.startsWith('#topic/')?'#curriculum':hash||'#home');if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
}
 /* ── Routing: show home ──────────────────────────────── */
function showHome(route = true) {
  if (route) {navigateTo('#home');return;}
  STATE.currentTopic = null;
  setPageClass('');
  updateSidebarProgress();
  renderHome();
  updateBreadcrumb(null);
  window.scrollTo(0, 0);
}

/* ── Routing: show topic ─────────────────────────────── */
function showTopic(id, route = true) {
  const topic = TOPICS.find(t => t.id === id);
  if (!topic) return;
  if (route && window.location.hash !== '#topic/'+id) {navigateTo('#topic/'+id);return;}
  if (window.innerWidth <= 700) setSidebarOpen(false);
  STATE.currentTopic = id;
  visitLesson(id);
  setPageClass('show-topic');
  updateSidebarProgress();
  renderTopic(topic);
  updateBreadcrumb(topic);
  window.scrollTo(0, 0);

  selectSidebarLevel(topic.level);
}

/* ── Routing: show certificate ───────────────────────── */
function showCertificate(route = true) {
  if (route && window.location.hash !== '#certificate') {navigateTo('#certificate');return;}
  STATE.currentTopic = null;
  setPageClass('show-certificate');
  const pct = getTotalProgress();
  if (pct === 100) document.body.classList.add('cert-unlocked');
  updateSidebarProgress();
  renderCertificate();
  updateBreadcrumb({ title: 'Certificate', level: null });
  window.scrollTo(0, 0);
}

/* ── Breadcrumb ──────────────────────────────────────── */
function updateBreadcrumb(topic) {
  const bc = $('#breadcrumb');
  if (!topic) {
    bc.innerHTML = `<a class="crumb-link" href="#home">zsh-academy</a>`;
    return;
  }
  if (topic.level === null) {
    bc.innerHTML = `
      <a class="crumb-link" href="#home">zsh-academy</a>
      <span class="sep">/</span>
      <span class="crumb-current">${escHtml(topic.title)}</span>`;
    return;
  }
  const lvl = LEVELS[topic.level];
  bc.innerHTML = `
    <a class="crumb-link" href="#home">zsh-academy</a>
    <span class="sep">/</span>
    <span class="crumb-current">${escHtml(topic.title)}</span>
    <span class="sep">·</span>
    <span style="font-size:0.75rem;color:var(--accent)">L${lvl.id}</span>`;
}

/* ── Render home ─────────────────────────────────────── */
function renderHome() {
  const page=$('#page-home'), next=TOPICS.find(t=>t.id===resumeTopic())||TOPICS[0];
  const completed=LEARNING.completed.length, practiced=LEARNING.practiced.length;
  const metric=(label,n,total)=>'<div class="learning-metric"><span>'+label+'</span><strong>'+n+'<small> / '+total+'</small></strong><progress value="'+n+'" max="'+total+'"></progress></div>';
  let html = '<section class="academy-hero"><div class="hero-copy"><span class="eyebrow"><span class="live-dot"></span> THE SHELL ENGINEERING WORKSPACE</span><h1>Master the shell.<br><span>Think in systems.</span></h1><p>From terminal fluency to advanced Zsh engineering. Learn, practice and assess your progress at your own pace.</p><div class="hero-actions"><a class="primary-action" href="#topic/'+next.id+'">Continue learning <span aria-hidden="true">→</span></a><a class="secondary-action" href="#curriculum">Explore curriculum</a></div></div><div class="hero-instrument" aria-hidden="true"><svg viewBox="0 0 360 240" class="signal-diagram"><defs><linearGradient id="signal-grad"><stop stop-color="var(--accent)" stop-opacity=".1"/><stop offset=".55" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent-purple)"/></linearGradient></defs><g stroke="var(--border2)" stroke-width="1" fill="none"><path d="M10 40H350M10 80H350M10 120H350M10 160H350M10 200H350M40 10V230M80 10V230M120 10V230M160 10V230M200 10V230M240 10V230M280 10V230M320 10V230"/><circle cx="180" cy="120" r="82"/><circle cx="180" cy="120" r="61" stroke-dasharray="3 6"/></g><path class="signal-line" d="'+signalPath()+'" fill="none" stroke="url(#signal-grad)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path class="signal-traveller" d="'+signalPath()+'" pathLength="100" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><g class="signal-nodes" fill="var(--accent)"><circle cx="95" cy="94" r="4"/><circle cx="204" cy="58" r="4"/><circle cx="314" cy="83" r="4"/></g><path d="M152 91H205L157 151H211" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/><text x="18" y="24" fill="var(--text-dim)" font-size="10" font-family="monospace">ZSH / LEARNING SIGNAL</text><text x="18" y="224" fill="var(--text-dim)" font-size="10" font-family="monospace">01 — CONCEPT → PRACTICE → MASTERY</text></svg><div class="instrument-caption"><span>18 LESSONS</span><span>7 LEVELS</span><span>105 QUESTIONS</span></div></div></section>';
  html+='<section class="dashboard-progress"><div class="dash-title"><span class="eyebrow">YOUR WORKSPACE</span><h2>Learning progress</h2></div><div class="metric-grid">'+metric('Lessons completed',completed,TOPICS.length)+metric('Practice passed',practiced,TOPICS.length)+metric('Levels completed',STATE.completedLevels.size,7)+'</div><div class="resume-panel"><div><small>CONTINUE WHERE YOU LEFT OFF</small><h3>'+escHtml(next.title)+'</h3><p>Level '+next.level+' · '+escHtml(LEVELS[next.level].label)+'</p></div><a class="primary-action" href="#topic/'+next.id+'">Resume lesson →</a></div>'+(LEARNING.notice?'<p role="status">'+escHtml(LEARNING.notice)+'</p>':'')+'</section>';
  html+='<section class="curriculum-section" id="curriculum-section"><div class="dash-title"><span class="eyebrow">THE LEARNING PATH</span><h2>Curriculum</h2><p>Seven levels, three branches. Every lesson includes practice and a guided application exercise.</p></div><div class="branches-grid">';
  for(const [key,b] of Object.entries(BRANCHES)){const ts=TOPICS.filter(t=>t.branch===key);html+='<article class="branch-card"><span class="branch-index">'+String(Object.keys(BRANCHES).indexOf(key)+1).padStart(2,'0')+'</span><div class="branch-name">'+escHtml(b.label)+'</div><div class="branch-count">'+ts.length+' lessons · '+ts.filter(t=>LEARNING.completed.includes(t.id)).length+' complete</div></article>';}
  html+='</div><div class="roadmap">';
  for(const lvl of LEVELS){const ts=TOPICS.filter(t=>t.level===lvl.id),done=isLevelComplete(lvl.id);html+='<section class="roadmap-level" data-level="'+lvl.id+'"><div class="rl-header"><div class="rl-dot '+(done?'done-dot':'')+'">'+(done?'✓':'0'+lvl.id)+'</div><div class="rl-title"><small>LEVEL '+lvl.id+'</small><h3 class="rl-name">'+escHtml(lvl.label)+'</h3></div><div class="rl-line"></div><span class="level-count">'+ts.filter(t=>LEARNING.completed.includes(t.id)).length+'/'+ts.length+' lessons</span></div><div class="rl-topics">';
  for(const t of ts){const done=LEARNING.completed.includes(t.id);html+='<a class="topic-card" href="#topic/'+t.id+'"><div class="tc-head"><span class="topic-glyph" aria-hidden="true">›_</span><span class="lesson-state">'+(done?'Complete':'Lesson')+'</span></div><h4 class="tc-title">'+escHtml(t.title)+'</h4><div class="tc-desc">'+escHtml(t.description)+'</div><div class="topic-bottom"><span>'+t.sections.length+' sections'+(LEARNING.practiced.includes(t.id)?' · Practice passed':'')+'</span><span aria-hidden="true">↗</span></div></a>';}html+='</div></section>';}
  html+='</div></section><section id="assessments-section"><div class="dash-title"><span class="eyebrow">CHECK YOUR KNOWLEDGE</span><h2>Assessments</h2><p>Four questions per attempt · 75% to pass · randomized from 15 questions per level.</p></div><div class="assessment-grid">';
  for(const l of LEVELS){const last=STATE.quizScores[l.id];html+='<article class="assessment-card"><small>LEVEL '+l.id+'</small><h3>'+escHtml(l.label)+'</h3><p>'+(last?'Last attempt: '+last.score+'/'+last.total:'Not attempted')+'</p><button class="secondary-action" onclick="openQuiz('+l.id+')">'+(isLevelQuizPassed(l.id)?'Practice again':'Start assessment')+' →</button></article>';}
  page.innerHTML=html+'</div></section>';
}

/* ── Render topic ────────────────────────────────────── */
function renderTopic(topic) {
  const page = $('#page-topic');
  const lvl = LEVELS[topic.level];
  const br = BRANCHES[topic.branch];
  const quizScore = STATE.quizScores[topic.level];

  let html = `
    <div class="topic-header">
      <div class="topic-badges">
        <span class="badge" style="background:${lvl.bg};color:${lvl.color}">Level ${lvl.id} · ${lvl.label}</span>
        <span class="badge" style="background:transparent;color:${br.color};border-color:${br.color}44">${br.icon} ${br.label}</span>
      </div>
      <h1>${escHtml(topic.title)}</h1>
      <div class="desc">${escHtml(topic.description)}</div>
      <div class="topic-tags">${topic.tags.map(t=>`<span class="tag">#${t}</span>`).join('')}</div>
    </div>
    <div class="topic-intro">${escHtml(topic.intro)}</div>
    ${topic.reviewPrerequisites ? `<div class="tip-box"><strong>Prerequisites:</strong> ${escHtml(topic.reviewPrerequisites)}</div>` : ''}`;

  html += '<details class="mobile-outline"><summary>On this page</summary>'+topic.sections.map((s,i)=>'<button type="button" data-jump="lesson-section-'+i+'">'+escHtml(s.heading)+'</button>').join('')+'<button type="button" data-jump="lesson-practice">Practice & application</button></details><div class="lesson-workspace"><article class="lesson-main">';
  topic.sections.forEach((sec,i) => {html += '<div id="lesson-section-'+i+'" class="lesson-anchor">'+renderSection(sec)+'</div>';});

  const practice = LESSON_PRACTICE[topic.id];
  if(practice) html += `<section class="content-section" id="lesson-practice"><div class="section-h2">Learning objective</div><p>${escHtml(practice.objective)}</p><div class="section-h2">Practice — prediction task</div><p>${escHtml(practice.prompt)}</p><form id="practice-form"><label for="practice-answer">Your answer</label> <input id="practice-answer" required autocomplete="off" class="practice-input"><button type="submit" class="btn-quiz-action btn-secondary">Check answer</button></form><p id="practice-feedback" role="status">${LEARNING.practiced.includes(topic.id)?'Previously passed.':''}</p><a href="${escHtml(practice.source)}" target="_blank" rel="noopener noreferrer">Reference</a>${practice.lab?`<div class="section-h2">Apply it — local exercise</div><p>${escHtml(practice.lab.task)}</p>${practice.lab.code?renderCode({lang:"zsh",text:practice.lab.code}):""}<details><summary>Expected observation / self-check</summary><p>${escHtml(practice.lab.expected)}</p></details><p>Run local examples only in a disposable native Zsh session. This academy does not execute shell commands or verify terminal output automatically.</p>`:""}</section>`;
  html += `<div class="tip-box"><button type="button" class="btn-quiz-action btn-secondary" id="finish-lesson" ${LEARNING.completed.includes(topic.id)?'disabled':''}>${LEARNING.completed.includes(topic.id)?'Lesson complete':'Mark lesson complete'}</button> <span id="lesson-status" role="status">${escHtml(LEARNING.notice)}</span></div>`;
  // Quiz section
  const quizData = QUIZZES[topic.level];
  const alreadyPassed = isLevelQuizPassed(topic.level);
  html += `
    <div class="quiz-trigger-wrap">
      <div class="quiz-trigger-label">— Level ${lvl.id} Assessment · ${QUESTION_POOLS[topic.level].length} question pool —</div>
      <button class="btn-start-quiz ${alreadyPassed ? 'done' : ''}" onclick="openQuiz(${topic.level})" id="btn-open-quiz-${topic.level}">
        ${alreadyPassed ? '✓ Quiz Passed' : '🎯 Take the Quiz — ' + quizData.length + ' questions'}
      </button>
      ${quizScore ? `<div class="quiz-score-badge visible">Score: ${quizScore.score}/${quizScore.total} — ${quizScore.passed ? '✓ Passed' : '✗ Try again'}</div>` : ''}
    </div>`;

  const pos=TOPICS.findIndex(t=>t.id===topic.id), prev=TOPICS[pos-1],next=TOPICS[pos+1];
  html += '<nav class="lesson-pagination" aria-label="Adjacent lessons">'+(prev?'<a class="secondary-action" href="#topic/'+prev.id+'">← '+escHtml(prev.title)+'</a>':'<a class="secondary-action" href="#home">← Dashboard</a>')+(next?'<a class="primary-action" href="#topic/'+next.id+'">'+escHtml(next.title)+' →</a>':'<a class="primary-action" href="#assessments">Assessments →</a>')+'</nav></article><aside class="lesson-outline"><div class="outline-inner"><span class="eyebrow">ON THIS PAGE</span><h3>Lesson outline</h3>'+topic.sections.map((s,i)=>'<button type="button" data-jump="lesson-section-'+i+'">'+escHtml(s.heading)+'</button>').join('')+'<button type="button" data-jump="lesson-practice">Practice & application</button><div class="outline-status">'+(LEARNING.completed.includes(topic.id)?'Lesson completed':'In progress')+'</div></div></aside></div>';
  page.innerHTML = html;
  page.querySelectorAll('[data-jump]').forEach(btn=>btn.addEventListener('click',()=>document.getElementById(btn.dataset.jump)?.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})));
  page.querySelectorAll('.copy-btn').forEach(attachCopyHandler);
  const form = page.querySelector('#practice-form');
  if(form) form.addEventListener('submit', e=>{e.preventDefault();const result=practiceAnswer(topic.id,page.querySelector('#practice-answer').value);if(result)page.querySelector('#practice-feedback').textContent=(result.ok?'Correct. ':'Not yet. Expected: '+result.expected+'. ')+result.feedback+(LEARNING.notice?' '+LEARNING.notice:'');});
  const finish=page.querySelector('#finish-lesson');if(finish)finish.addEventListener('click',()=>{finishLesson(topic.id);updateSidebarProgress();finish.disabled=true;finish.textContent='Lesson complete';page.querySelector('#lesson-status').textContent=LEARNING.notice||'Saved locally.';});
}

function renderSection(sec) {
  let html = `<div class="content-section">
    <div class="section-h2"><span class="hash">#</span> ${escHtml(sec.heading)}</div>`;

  if (sec.review) html += `<details class="tip-box curriculum-review" ${sec.review.status.includes("Operational")||sec.review.note.includes("Do not")?"open":""}><summary>${escHtml(sec.review.status)}</summary><p>${escHtml(sec.review.note)}</p>${sec.review.sources.map(s=>`<a href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escHtml(s.name)}</a>`).join(' · ')}</details>`;
  if (sec.body) html += `<div class="section-body">${escHtml(sec.body).replace(/`([^`]+)`/g,'<code>$1</code>')}</div>`;
  if (sec.table) html += renderTable(sec.table);
  if (sec.code) html += renderCode(sec.code);
  if (sec.tip) html += `<div class="tip-box"><strong>💡 Tip:</strong>${escHtml(sec.tip).replace(/`([^`]+)`/g,'<code>$1</code>')}</div>`;
  if (sec.subsections) sec.subsections.forEach(s => { html += renderSection(s); });

  html += `</div>`;
  return html;
}

function renderTable({ headers, rows }) {
  let html = `<div class="data-table-wrap"><table class="data-table">
    <thead><tr>${headers.map(h=>`<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>`;
  rows.forEach(row => {
    html += `<tr>${row.map((cell, i) => {
      const safe = escHtml(cell).replace(/`([^`]+)`/g,'<code>$1</code>');
      return `<td>${i === 0 ? `<span class="td-cmd">${safe}</span>` : safe}</td>`;
    }).join('')}</tr>`;
  });
  html += `</tbody></table></div>`;
  return html;
}

function renderCode({ lang, text }) {
  const highlighted = highlight(text);
  return `
    <div class="code-block">
      <span class="code-lang">${escHtml(lang)}</span>
      <button class="copy-btn" data-code="${escHtml(text).replace(/\r/g,'&#13;').replace(/\n/g,'&#10;')}">Copy</button>
      <pre><code>${highlighted}</code></pre>
    </div>`;
}

function attachCopyHandler(btn) {
  btn.addEventListener('click', () => {
    const code = btn.dataset.code || btn.closest('.code-block')?.querySelector('code')?.textContent || '';
    Promise.resolve().then(() => navigator.clipboard.writeText(code)).then(() => {
      btn.textContent = '✓ Copied';
      btn.classList.add('copied');
      setTimeout(() => { btn.textContent = 'Copy'; btn.classList.remove('copied'); }, 1600);
    }).catch(() => { btn.textContent = 'Copy failed'; btn.setAttribute('aria-label','Copy failed; select the displayed code manually'); });
  });
}

/* ── Quiz logic ──────────────────────────────────────── */
let quizState = {};
let quizReturnFocus = null;

function openQuiz(levelId) {
  if (!$('#quiz-overlay').classList.contains('open')) quizReturnFocus = document.activeElement;
  const questions = makeAttempt(levelId);
  if (questions.length!==4) return;
  rememberAttempt(levelId,questions);
  quizState = { levelId, questions, current: 0, score: 0, answered: false, missed:[], responses:[], attemptId:crypto.randomUUID(), startedAt:new Date().toISOString(), submitted:false };
  renderQuizQuestion();
  $('#quiz-overlay').classList.add('open');
  $('#app').inert=true;
  $('#quiz-modal').focus();
}

function renderQuizQuestion() {
  const { questions, current } = quizState;
  const q = questions[current];
  const total = questions.length;
  const modal = $('#quiz-modal');

  const pct = (current / total) * 100;
  modal.innerHTML = `
    <div class="quiz-modal-header">
      <div class="quiz-modal-title">🎯 Level Quiz — ${LEVELS[quizState.levelId].label}</div>
      <button class="quiz-close" onclick="closeQuiz()">✕</button>
    </div>
    <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
    <div class="quiz-q-num">Question ${current + 1} of ${total}</div>
    <div class="quiz-question">${escHtml(q.q).replace(/`([^`]+)`/g, '<code>$1</code>')}</div>
    ${q.reviewStatus ? `<p class="quiz-q-num">${escHtml(q.reviewStatus)}</p>` : ''}
    <div class="quiz-options" id="quiz-opts">
      ${q.opts.map((opt, i) => `
        <button class="quiz-option" onclick="selectOption(${i})" data-idx="${i}">
          <span class="opt-letter">${'ABCD'[i]}</span>
          <span>${escHtml(opt)}</span>
        </button>`).join('')}
    </div>
    <div class="quiz-feedback" id="quiz-feedback"></div>
    <div class="quiz-actions">
      <button class="btn-quiz-next" id="btn-quiz-next" disabled onclick="nextQuestion()">
        ${current < total - 1 ? 'Next →' : 'See Results'}
      </button>
    </div>`;
  quizState.answered = false;
}

function selectOption(idx) {
  if (!quizState.questions?.[quizState.current] || quizState.answered || !Number.isInteger(idx) || idx < 0 || idx >= quizState.questions[quizState.current].opts.length) return;
  quizState.answered = true;

  const { questions, current } = quizState;
  const q = questions[current];
  const correct = q.ans === idx;
  quizState.responses.push({questionId:q.id,option:q.optionOrder[idx]});

  if (correct) quizState.score++; else quizState.missed.push(q);

  $$('.quiz-option').forEach((btn, i) => {
    btn.disabled = true;
    if (i === q.ans) btn.classList.add('correct');
    if (i === idx && !correct) btn.classList.add('wrong');
    if (i === idx) btn.classList.add('selected');
  });

  const fb = $('#quiz-feedback');
  fb.className = `quiz-feedback ${correct ? 'correct' : 'wrong'}`;
  fb.innerHTML = `<strong>${correct ? '✓ Correct!' : '✗ Incorrect.'}</strong> ${escHtml(q.exp)}`;

  $('#btn-quiz-next').disabled = false;
}

function nextQuestion() {
  if (!quizState.answered || quizState.current>=quizState.questions.length) return;
  quizState.current++;
  if (quizState.current >= quizState.questions.length) {
    showQuizResults();
  } else {
    renderQuizQuestion();
  }
}

function showQuizResults() {
  if(quizState.submitted || !quizState.questions || quizState.responses.length!==quizState.questions.length)return;
  const { score, questions, levelId } = quizState;
  const total = questions.length;
  const pct = Math.round((score / total) * 100);
  const passed = score / total >= 0.75;

  recordAssessment({id:quizState.attemptId,edition:ASSESSMENT_EDITION,level:levelId,startedAt:quizState.startedAt,submittedAt:new Date().toISOString(),answers:quizState.responses,score,total,passed});
  quizState.submitted=true;
  updateSidebarProgress();

  const modal = $('#quiz-modal');
  const icon = passed ? '🏆' : pct >= 50 ? '📊' : '❌';
  const color = passed ? 'var(--accent-green)' : pct >= 50 ? 'var(--accent-orange)' : 'var(--accent-red)';
  const msg = passed
    ? 'Assessment passed. You may mark this level complete; a short assessment is not evidence of comprehensive mastery.'
    : pct >= 50
    ? 'Good attempt! Review the topics and try again to unlock level completion.'
    : 'Keep studying! Re-read the sections and attempt the quiz again when ready.';

  modal.innerHTML = `
    <div class="quiz-result">
      <div class="quiz-result-icon">${icon}</div>
      <div class="quiz-result-title">${passed ? 'Quiz Passed!' : 'Quiz Complete'}</div>
      <div class="quiz-result-score" style="color:${color}">${score}/${total}</div>
      <div style="color:${color};font-size:0.9rem;margin-bottom:0.5rem;font-family:var(--mono)">${pct}% — ${passed ? 'PASS ✓' : 'FAIL ✗'} (75% to pass)</div>
      <div class="quiz-result-msg">${msg}</div>
      ${quizState.missed.length?`<div class="tip-box"><strong>Review these learning objectives</strong>${quizState.missed.map(q=>`<p>${escHtml(q.q)} — ${escHtml(q.exp)} <a href="#topic/${q.topicId}" onclick="closeQuiz()">Review lesson</a></p>`).join('')}</div>`:''}
      <div>
        ${!passed ? `<button class="btn-quiz-action btn-secondary" onclick="openQuiz(${levelId})">↩ Retry Quiz</button>` : ''}
        ${passed ? `<button class="btn-quiz-action btn-success" onclick="closeQuiz(); markLevelComplete(${levelId})">✓ Mark Level Complete</button>` : ''}
        <button class="btn-quiz-action btn-secondary" onclick="closeQuiz()">Close</button>
      </div>
    </div>`;
}

function closeQuiz() {
  $('#quiz-overlay').classList.remove('open');
  $('#app').inert=false;
  quizState = {};
  const returnFocus=quizReturnFocus;quizReturnFocus=null;
  // Refresh topic view to update quiz button state
  if (STATE.currentTopic) {
    const topic = TOPICS.find(t => t.id === STATE.currentTopic);
    if (topic) renderTopic(topic);
    $('#btn-open-quiz-'+topic.level)?.focus();
  } else {renderHome();if(returnFocus?.isConnected)returnFocus.focus();else $('#content').focus();}
}

/* ── Level completion ────────────────────────────────── */
function markLevelComplete(lvl) {
  if (isLevelComplete(lvl) || !completeLevel(lvl)) return;
  updateSidebarProgress();

  // Flash feedback
  const btn = $(`.level-group[data-level="${lvl}"] .btn-complete`);
  if (btn) {
    btn.textContent = '✓ Level Complete';
    btn.className = 'btn-complete done';
    btn.onclick = null;
  }

  // Check if all done → show certificate prompt
  if (STATE.completedLevels.size === 7) {
    setTimeout(() => {
      if (confirm('🎉 Congratulations! You\'ve completed all 7 levels! View your certificate?')) {
        showCertificate();
      }
    }, 400);
  }
}

/* ── Certificate ─────────────────────────────────────── */
function renderCertificate() {
  const page = $('#page-certificate');
  const pct = getTotalProgress();
  const unlocked = pct === 100;
  const name = STATE.certName || 'Your Name';
  const today = STATE.completedAt ? new Date(STATE.completedAt).toLocaleDateString('en-GB', { day:'numeric', month:'long', year:'numeric' }) : 'Historical completion — date not recorded';

  let html = `
    <div style="max-width:860px;margin:0 auto;padding:2rem 0">
      <div class="section-label" style="margin-bottom:1.5rem">Course Certificate</div>`;

  if (!unlocked) {
    html += `
      <div class="cert-locked-notice">
        <div class="cert-locked-icon">🔒</div>
        <div class="cert-locked-title">Certificate Locked</div>
        <div class="cert-locked-msg">Complete all 7 mastery levels and pass their quizzes to unlock your certificate of completion.</div>
        <div class="cert-locked-progress">${pct}% complete — ${7 - STATE.completedLevels.size} level${7 - STATE.completedLevels.size !== 1 ? 's' : ''} remaining</div>
      </div>`;
  } else {
    // Name entry
    html += `
      <div class="cert-actions" style="margin-bottom:1.5rem;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <input id="cert-name-input" type="text" placeholder="Enter your name for the certificate"
          value="${escHtml(STATE.certName)}"
          style="background:#161b22;border:1px solid #30363d;border-radius:6px;padding:0.5rem 1rem;color:#e6edf3;font-size:0.9rem;flex:1;min-width:200px;font-family:inherit;outline:none"
          oninput="updateCertName(this.value)" />
        <button onclick="window.print()" class="btn-print">🖨 Print / Save PDF</button>
      </div>`;
  }

  html += `
      <div class="${unlocked ? 'certificate-wrap' : 'certificate-wrap'}" ${!unlocked ? 'style="display:none"' : ''}>
        <div class="certificate">
          <div class="cert-watermark">ZSH</div>
          <div class="cert-corner tl"></div>
          <div class="cert-corner tr"></div>
          <div class="cert-corner bl"></div>
          <div class="cert-corner br"></div>

          <div class="cert-badge">🛡️</div>
          <div class="cert-academy">Zsh Mastery Academy</div>
          <div class="cert-title">Certificate of Completion</div>
          <div class="cert-divider"></div>
          <div class="cert-certifies">This certifies that</div>
          <div class="cert-name" id="cert-display-name">${escHtml(name)}</div>
          <div class="cert-desc">has completed the seven-level Zsh Mastery Academy learning path, covering shell fundamentals, scripting, and security-automation topics.</div>
          <div class="cert-disclaimer">Independent learning record — not an accredited qualification or vendor-issued certification.</div>

          <div class="cert-levels">
            ${LEVELS.map(l => `<span class="cert-level-tag" style="color:${l.color};border-color:${l.color};background:${l.bg}">L${l.id} ${l.label}</span>`).join('')}
          </div>

          <div class="cert-footer">
            <div>
              <div class="cert-sig">// Zsh Academy</div>
              <div style="font-size:0.68rem;color:var(--text-dim);margin-top:2px">Three branches · Seven levels</div>
            </div>
            <div class="cert-date">${today}</div>
          </div>
        </div>
      </div>
    </div>`;

  page.innerHTML = html;
}

function updateCertName(val) {
  STATE.certName = val;
  saveState();
  const disp = $('#cert-display-name');
  if (disp) disp.textContent = val || 'Your Name';
}

/* ── Init ────────────────────────────────────────────── */
function init() {
  let recoveryError=null;try{recoverRestore();}catch(e){recoveryError=e;}
  if(recoveryError){storageWritable=false;learningWritable=false;}
  loadState();
  loadLearning();
  if(recoveryError){announceStorage('Restore recovery failed. Existing records retained; progress changes are temporary.');}
  buildSidebar();
  updateSidebarProgress();
  initSidebarControls();
  applyRoute();
  initAppearance();
  window.addEventListener('hashchange', applyRoute);

  // Escape: close the most immediate interaction first
  document.addEventListener('keydown', e => {
    if(e.key==='Tab' && $('#quiz-overlay').classList.contains('open')){
      const nodes=[...$('#quiz-modal').querySelectorAll('button:not(:disabled),a[href],input:not(:disabled)')];if(nodes.length){const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&(document.activeElement===first||document.activeElement===$('#quiz-modal'))){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
    }
    if (e.key !== 'Escape' || document.getElementById('search-dialog').open) return;
    if ($('#quiz-overlay').classList.contains('open')) closeQuiz();
    else if (window.innerWidth <= 700 && STATE.sidebarVisible) setSidebarOpen(false);
    else if (STATE.currentTopic) showHome();
  });

  // Close mobile sidebar on outside click
  document.addEventListener('click', e => {
    if (window.innerWidth <= 700) {
      const sidebar = $('#sidebar');
      if (sidebar.classList.contains('mobile-open') &&
          !sidebar.contains(e.target) &&
          !$('#sidebar-open-btn').contains(e.target)) {
        setSidebarOpen(false);
      }
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
