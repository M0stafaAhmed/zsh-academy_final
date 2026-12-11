'use strict';
// Versioned local state: the previous key is never overwritten.
const LEGACY_STATE_KEY = 'zsh-academy-state';
const STATE_KEY = 'zsh-academy-state-v2';
const STATE = {
  completedLevels: new Set(), quizScores: {}, bestPasses: {},
  legacyReview: [], currentTopic: null, sidebarPinned: true,
  sidebarVisible: true, certName: '', completedAt: null, storageNotice: ''
};
const validLevel = n => Number.isInteger(n) && LEVELS.some(l => l.id === n);
const validScore = (s, level) => s && Number.isInteger(s.score) &&
  Number.isInteger(s.total) && s.total === QUIZZES[level].length &&
  s.score >= 0 && s.score <= s.total;
const passingScore = s => s.score / s.total >= 0.75;
function normalizeState(input, legacy = false) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Invalid progress record');
  if (!legacy && input.version !== 2) throw Error('Unsupported progress version');
  const quizScores = {}, bestPasses = {};
  for (const {id} of LEVELS) {
    const q = input.quizScores?.[id];
    const best = input.bestPasses?.[id];
    if (validScore(q,id)) quizScores[id] = {score:q.score,total:q.total,passed:passingScore(q)};
    if (validScore(best,id) && passingScore(best)) bestPasses[id] = {score:best.score,total:best.total,passed:true};
    if (quizScores[id]?.passed && (!bestPasses[id] || quizScores[id].score > bestPasses[id].score)) bestPasses[id] = {...quizScores[id]};
  }
  const completedLevels = new Set(), legacyReview = new Set();
  for (const id of Array.isArray(input.completedLevels) ? input.completedLevels : []) {
    if (!validLevel(id)) continue;
    if (bestPasses[id]) completedLevels.add(id);
    else legacyReview.add(id);
  }
  for (const id of Array.isArray(input.legacyReview) ? input.legacyReview : []) {
    if (validLevel(id) && !completedLevels.has(id)) legacyReview.add(id);
  }
  const date = typeof input.completedAt === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(input.completedAt) &&
    Number.isFinite(Date.parse(input.completedAt)) ? input.completedAt : null;
  return {completedLevels,quizScores,bestPasses,legacyReview:[...legacyReview],
    certName:typeof input.certName === 'string' ? input.certName : '',
    completedAt:completedLevels.size === LEVELS.length ? date : null};
}
let storageWritable = true;
function announceStorage(message) {
  STATE.storageNotice = message;
  if (typeof document !== 'undefined') {
    const notice = document.getElementById('storage-notice');
    if (notice) {notice.textContent = message; notice.hidden = !message;}
  }
}
function saveState() {
  if (!storageWritable) return false;
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({
      version:2, completedLevels:[...STATE.completedLevels], quizScores:STATE.quizScores,
      bestPasses:STATE.bestPasses, legacyReview:STATE.legacyReview, certName:STATE.certName,
      completedAt:STATE.completedAt
    }));
    return true;
  } catch(e) { announceStorage('Progress could not be saved. Keep this tab open; browser storage is unavailable.'); return false; }
}
function loadState() {
  try {
    const current = localStorage.getItem(STATE_KEY);
    const previous = current === null ? localStorage.getItem(LEGACY_STATE_KEY) : null;
    if (current === null && previous === null) return;
    Object.assign(STATE, normalizeState(JSON.parse(current ?? previous), current === null));
    if (STATE.legacyReview.length) announceStorage('Some historical completion records lack a recorded passing score. Original progress is preserved; review these levels before certificate issuance.');
    if (current === null) saveState();
  } catch(e) {
    storageWritable = false;
    announceStorage('Stored progress could not be read. Existing records have not been overwritten; new progress is temporary.');
  }
}
function recordQuiz(level,score,total) {
  if (!validLevel(level) || !validScore({score,total},level)) return false;
  const result = {score,total,passed:passingScore({score,total})};
  STATE.quizScores[level] = result;
  if (result.passed && (!STATE.bestPasses[level] || score > STATE.bestPasses[level].score)) STATE.bestPasses[level] = {...result};
  saveState();
  return result;
}
function completeLevel(level) {
  if (!validLevel(level) || !STATE.bestPasses[level]) return false;
  STATE.completedLevels.add(level);
  STATE.legacyReview = STATE.legacyReview.filter(id => id !== level);
  if (STATE.completedLevels.size === LEVELS.length && !STATE.completedAt) STATE.completedAt = new Date().toISOString();
  saveState();
  return true;
}
function getTotalProgress() { return Math.round(100 * STATE.completedLevels.size / LEVELS.length); }
function isLevelQuizPassed(lvl) { return Boolean(STATE.bestPasses[lvl]); }
function isLevelComplete(lvl) { return STATE.completedLevels.has(lvl); }
