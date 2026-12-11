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
function buildSidebar() {
  const nav = $('#sb-nav');
  nav.innerHTML = '';

  LEVELS.forEach(lvl => {
    const lvlTopics = TOPICS.filter(t => t.level === lvl.id);
    const isDone = isLevelComplete(lvl.id);
    const quizPassed = isLevelQuizPassed(lvl.id);

    const group = el('div', `level-group ${isDone ? 'done' : ''}`);
    group.dataset.level = lvl.id;

    // Header
    const header = el('button', 'level-header');
    header.type = 'button';
    header.setAttribute('aria-expanded','false');
    header.innerHTML = `
      <span class="level-toggle-icon">▶</span>
      <span class="level-badge" style="background:${lvl.bg};color:${lvl.color}">L${lvl.id}</span>
      <span class="level-title-text" style="color:${lvl.color}">${lvl.label}</span>
      <span class="level-check" style="color:${lvl.color}">✓</span>
    `;
    header.addEventListener('click', () => {
      if (!STATE.sidebarPinned) setSidebarPinned(true);
      const open = group.classList.toggle('open');
      header.setAttribute('aria-expanded', String(open));
    });
    group.appendChild(header);

    // Topics list
    const topicList = el('div', 'level-topics');
    lvlTopics.forEach(t => {
      const link = el('button', 'topic-link');
      link.type = 'button';
      link.dataset.topicId = t.id;
      link.innerHTML = `
        <span class="topic-icon">${BRANCHES[t.branch].icon}</span>
        <span>${t.title}</span>
      `;
      link.style.borderLeftColor = STATE.currentTopic === t.id ? BRANCHES[t.branch].color : 'transparent';
      link.classList.toggle('active', STATE.currentTopic === t.id);
      link.addEventListener('click', () => showTopic(t.id));
      topicList.appendChild(link);
    });
    group.appendChild(topicList);

    // Level actions
    const actions = el('div', 'level-actions');
    const btnComplete = el('button', `btn-complete${isDone ? ' done' : ''}${!quizPassed && !isDone ? ' locked' : ''}`);

    if (isDone) {
      btnComplete.innerHTML = '✓ Level Complete';
    } else if (!quizPassed) {
      btnComplete.innerHTML = '🔒 Pass quiz to unlock';
      btnComplete.title = 'Complete the mini-quiz for this level first';
    } else {
      btnComplete.innerHTML = '⬛ Mark Level Complete';
      btnComplete.onclick = () => markLevelComplete(lvl.id);
    }
    actions.appendChild(btnComplete);
    group.appendChild(actions);

    nav.appendChild(group);
  });
}

function updateSidebarProgress() {
  const pct = getTotalProgress();
  const circumference = 220;
  const offset = circumference - (circumference * pct / 100);

  $('#ring-fill').style.strokeDashoffset = offset;

  // Color ring based on progress
  const color = pct === 100 ? '#f0883e' : pct >= 70 ? '#3fb950' : '#58a6ff';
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
  const button = $('#btn-pin-sidebar');
  $('#sidebar').classList.toggle('collapsed', !pinned);
  button.textContent = pinned ? '📌 Pinned' : '↔';
  button.classList.toggle('active',pinned);
  button.setAttribute('aria-pressed',String(pinned));
  button.setAttribute('aria-label',pinned ? 'Collapse navigation' : 'Expand navigation');
}
function setSidebarOpen(open) {
  const sidebar = $('#sidebar'), button = $('#sidebar-open-btn');
  const mobile = window.innerWidth <= 700;
  STATE.sidebarVisible = open;
  sidebar.classList.toggle('hidden',!open && !mobile);
  sidebar.classList.toggle('mobile-open',open && mobile);
  document.body.classList.toggle('sidebar-hidden',!open && !mobile);
  button.style.display = open && !mobile ? 'none' : 'flex';
  button.setAttribute('aria-expanded',String(open));
}
function initSidebarControls() {
  $('#btn-hide-sidebar').addEventListener('click', () => setSidebarOpen(false));
  $('#btn-pin-sidebar').addEventListener('click', () => setSidebarPinned(!STATE.sidebarPinned));
  $('#sidebar-open-btn').addEventListener('click', () => setSidebarOpen(!STATE.sidebarVisible));
  const mobile = window.matchMedia('(max-width: 700px)');
  setSidebarOpen(!mobile.matches);
  mobile.addEventListener('change', e => { setSidebarPinned(true); setSidebarOpen(!e.matches); });
}
function setPageClass(page) {
  document.body.classList.remove('show-topic','show-certificate','cert-unlocked');
  if (page) document.body.classList.add(page);
}
function navigateTo(hash) {
  if (window.location.hash !== hash) window.location.hash = hash;
}
function applyRoute() {
  const hash = window.location.hash;
  if (hash === '#certificate') showCertificate(false);
  else if (hash.startsWith('#topic/')) {
    const id = hash.slice(7);
    if (TOPICS.some(t=>t.id===id)) showTopic(id,false);
    else showHome(false);
  } else showHome(false);
}
/* ── Routing: show home ──────────────────────────────── */
function showHome(route = true) {
  if (route) navigateTo('#home');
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
  if (route) navigateTo('#topic/' + id);
  if (window.innerWidth <= 700) setSidebarOpen(false);
  STATE.currentTopic = id;
  visitLesson(id);
  setPageClass('show-topic');
  updateSidebarProgress();
  renderTopic(topic);
  updateBreadcrumb(topic);
  window.scrollTo(0, 0);

  // Open sidebar group for this level
  $$('.level-group').forEach(g => {
    if (parseInt(g.dataset.level) === topic.level) { g.classList.add('open'); g.querySelector('.level-header').setAttribute('aria-expanded','true'); }
  });
}

/* ── Routing: show certificate ───────────────────────── */
function showCertificate(route = true) {
  if (route) navigateTo('#certificate');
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
    <span style="font-size:0.75rem;color:${lvl.color}">L${lvl.id}</span>`;
}

/* ── Render home ─────────────────────────────────────── */
function renderHome() {
  const page = $('#page-home');
  const totalTopics = TOPICS.length;
  const totalSections = TOPICS.reduce((a,t) => a + t.sections.length, 0);

  let html = `
    <div class="home-hero">
      <div class="home-prompt">% man zsh-academy</div>
      <h1>Zsh Mastery Academy</h1>
      <p>A comprehensive, structured curriculum from terminal survival to professional pentest automation. Three branches. Seven levels. No shortcuts.</p>
      <div class="stats-row">
        <div class="stat-item"><div class="stat-val">${totalTopics}</div><div class="stat-lbl">Topics</div></div>
        <div class="stat-item"><div class="stat-val">3</div><div class="stat-lbl">Branches</div></div>
        <div class="stat-item"><div class="stat-val">7</div><div class="stat-lbl">Mastery Levels</div></div>
        <div class="stat-item"><div class="stat-val">${totalSections}</div><div class="stat-lbl">Content Sections</div></div>
        <div class="stat-item"><div class="stat-val">${getTotalProgress()}%</div><div class="stat-lbl">Progress</div></div>
      </div>
    </div>

    <div class="tip-box"><strong>Learning progress:</strong> ${LEARNING.completed.length}/${TOPICS.length} lessons · ${LEARNING.practiced.length}/${TOPICS.length} exercises completed. <a href="#topic/${resumeTopic()}">Resume lesson →</a>${LEARNING.notice ? `<p role="status">${escHtml(LEARNING.notice)}</p>` : ''}<p>Lesson progress is separate from historical level completion and certificates.</p></div>
    <div style="margin-bottom:2.5rem">
      <div class="section-label">Curriculum Branches</div>
      <div class="branches-grid">`;

  Object.entries(BRANCHES).forEach(([key, b]) => {
    const cnt = TOPICS.filter(t => t.branch === key).length;
    html += `<div class="branch-card" style="border-color:${b.color}22">
      <div class="branch-icon">${b.icon}</div>
      <div class="branch-name" style="color:${b.color}">${b.label}</div>
      <div class="branch-count">${cnt} topics</div>
    </div>`;
  });

  html += `</div></div><div class="section-label">Mastery Roadmap</div><div class="roadmap">`;

  LEVELS.forEach(lvl => {
    const lvlTopics = TOPICS.filter(t => t.level === lvl.id);
    const isDone = isLevelComplete(lvl.id);
    html += `
      <div class="roadmap-level">
        <div class="rl-header">
          <div class="rl-dot ${isDone ? 'done-dot' : ''}" style="background:${lvl.bg};border-color:${lvl.color};color:${lvl.color}">${isDone ? '✓' : lvl.id}</div>
          <div class="rl-name" style="color:${lvl.color}">${lvl.label}</div>
          <div class="rl-line"></div>
        </div>
        <div class="rl-topics">`;
    lvlTopics.forEach(t => {
      const b = BRANCHES[t.branch];
      html += `<a class="topic-card" href="#topic/${t.id}" style="border-color:${isDone ? b.color+'33' : ''}">
        <div class="tc-head"><span class="tc-icon">${b.icon}</span><span class="tc-title">${escHtml(t.title)}</span></div>
        <div class="tc-desc">${escHtml(t.description)}</div>
        <div class="tc-desc">${LEARNING.completed.includes(t.id) ? "Lesson complete" : "Not completed"}${LEARNING.practiced.includes(t.id) ? " · Practice passed" : ""}</div>
        <div class="tc-tags">${t.tags.slice(0,3).map(tg=>`<span class="tc-tag">#${tg}</span>`).join('')}</div>
      </a>`;
    });
    html += `</div></div>`;
  });

  html += `</div>`;
  page.innerHTML = html;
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

  topic.sections.forEach(sec => {
    html += renderSection(sec);
  });

  const practice = LESSON_PRACTICE[topic.id];
  if(practice) html += `<section class="content-section"><div class="section-h2">Learning objective</div><p>${escHtml(practice.objective)}</p><div class="section-h2">Practice — prediction task</div><p>${escHtml(practice.prompt)}</p><form id="practice-form"><label for="practice-answer">Your answer</label> <input id="practice-answer" required autocomplete="off" class="practice-input"><button type="submit" class="btn-quiz-action btn-secondary">Check answer</button></form><p id="practice-feedback" role="status">${LEARNING.practiced.includes(topic.id)?'Previously passed.':''}</p><a href="${escHtml(practice.source)}" target="_blank" rel="noopener noreferrer">Reference</a>${practice.lab?`<div class="section-h2">Apply it — local exercise</div><p>${escHtml(practice.lab.task)}</p>${practice.lab.code?renderCode({lang:"zsh",text:practice.lab.code}):""}<details><summary>Expected observation / self-check</summary><p>${escHtml(practice.lab.expected)}</p></details><p>Run local examples only in a disposable native Zsh session. This academy does not execute shell commands or verify terminal output automatically.</p>`:""}</section>`;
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

  page.innerHTML = html;
  page.querySelectorAll('.copy-btn').forEach(attachCopyHandler);
  const form = page.querySelector('#practice-form');
  if(form) form.addEventListener('submit', e=>{e.preventDefault();const result=practiceAnswer(topic.id,page.querySelector('#practice-answer').value);if(result)page.querySelector('#practice-feedback').textContent=(result.ok?'Correct. ':'Not yet. Expected: '+result.expected+'. ')+result.feedback+(LEARNING.notice?' '+LEARNING.notice:'');});
  const finish=page.querySelector('#finish-lesson');if(finish)finish.addEventListener('click',()=>{finishLesson(topic.id);finish.disabled=true;finish.textContent='Lesson complete';page.querySelector('#lesson-status').textContent=LEARNING.notice||'Saved locally.';});
}

function renderSection(sec) {
  let html = `<div class="content-section">
    <div class="section-h2"><span class="hash">#</span> ${escHtml(sec.heading)}</div>`;

  if (sec.review) html += `<div class="tip-box curriculum-review"><strong>${escHtml(sec.review.status)}</strong><p>${escHtml(sec.review.note)}</p>${sec.review.sources.map(s=>`<a href="${escHtml(s.url)}" target="_blank" rel="noopener noreferrer">${escHtml(s.name)}</a>`).join(' · ')}</div>`;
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

function openQuiz(levelId) {
  const questions = makeAttempt(levelId);
  if (questions.length!==4) return;
  rememberAttempt(levelId,questions);
  quizState = { levelId, questions, current: 0, score: 0, answered: false, missed:[] };
  renderQuizQuestion();
  $('#quiz-overlay').classList.add('open');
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
  const { score, questions, levelId } = quizState;
  const total = questions.length;
  const pct = Math.round((score / total) * 100);
  const passed = score / total >= 0.75;

  recordQuiz(levelId,score,total);
  updateSidebarProgress();

  const modal = $('#quiz-modal');
  const icon = passed ? '🏆' : pct >= 50 ? '📊' : '❌';
  const color = passed ? '#3fb950' : pct >= 50 ? '#d2991d' : '#ff7b72';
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
  quizState = {};
  // Refresh topic view to update quiz button state
  if (STATE.currentTopic) {
    const topic = TOPICS.find(t => t.id === STATE.currentTopic);
    if (topic) renderTopic(topic);
  }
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
      <div style="margin-bottom:1.5rem;display:flex;gap:10px;align-items:center;flex-wrap:wrap">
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
              <div style="font-size:0.68rem;color:#484f58;margin-top:2px">Three branches · Seven levels</div>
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
  loadState();
  loadLearning();
  buildSidebar();
  updateSidebarProgress();
  initSidebarControls();
  applyRoute();
  window.addEventListener('hashchange', applyRoute);

  // Escape: close the most immediate interaction first
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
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
