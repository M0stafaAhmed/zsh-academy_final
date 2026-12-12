'use strict';
// Versioned local state: the previous key is never overwritten.
const LEGACY_STATE_KEY = 'zsh-academy-state';
const PREVIOUS_STATE_KEY = 'zsh-academy-state-v2';
const STATE_KEY = 'zsh-academy-state-v3';
const ASSESSMENT_EDITION = 'academy-pool-1';
const STATE = {
  completedLevels: new Set(), quizScores: {}, bestPasses: {},
  legacyReview: [], qaFixture:false, attempts: [], historicalScores: {latest:{},best:{}}, currentTopic: null, sidebarPinned: true,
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
// Submitted answers use canonical option indices, independent of display order.
// Edition 1 is bound to the original 105-question bank. Preserve an edition before changing its scoring data.
function validateAttempt(a) {
  if (!a || typeof a!=='object' || a.edition!==ASSESSMENT_EDITION ||
      typeof a.id!=='string' || !/^[a-f0-9-]{36}$/.test(a.id) ||
      !validLevel(a.level) || !Array.isArray(a.answers) || a.answers.length!==4 ||
      typeof a.startedAt!=='string' || typeof a.submittedAt!=='string' ||
      !Number.isFinite(Date.parse(a.startedAt)) || !Number.isFinite(Date.parse(a.submittedAt)) ||
      Date.parse(a.startedAt)>Date.parse(a.submittedAt)) throw Error('Invalid assessment evidence');
  const seen=new Set(),answers=a.answers.map(r=>{
    const q=QUESTION_POOLS[a.level].find(q=>q.id===r?.questionId);
    if(!q||seen.has(q.id)||!Number.isInteger(r.option)||r.option<0||r.option>=q.opts.length)throw Error('Invalid assessment response');
    seen.add(q.id);return {questionId:q.id,option:r.option};
  });
  const score=answers.reduce((sum,r)=>sum+Number(QUESTION_POOLS[a.level].find(q=>q.id===r.questionId).ans===r.option),0);
  const total=answers.length,passed=passingScore({score,total});
  if(a.score!==score||a.total!==total||a.passed!==passed)throw Error('Assessment score disagrees with answer evidence');
  return {id:a.id,edition:a.edition,level:a.level,startedAt:a.startedAt,submittedAt:a.submittedAt,answers,score,total,passed};
}
function reconcileScores(historical,attempts) {
  const latest={},best={},verifiedBest={};
  for(const {id} of LEVELS){
    const q=historical.latest?.[id],b=historical.best?.[id];
    if(validScore(q,id))latest[id]={score:q.score,total:q.total,passed:passingScore(q)};
    if(validScore(b,id)&&passingScore(b))best[id]={score:b.score,total:b.total,passed:true};
    if(latest[id]?.passed&&(!best[id]||latest[id].score>best[id].score))best[id]={...latest[id]};
  }
  for(const a of attempts){
    const result={score:a.score,total:a.total,passed:a.passed};
    latest[a.level]=result;
    if(a.passed&&(!best[a.level]||a.score>best[a.level].score))best[a.level]=result;
    if(a.passed&&(!verifiedBest[a.level]||a.score>verifiedBest[a.level].score))verifiedBest[a.level]=a;
  }
  return {latest,best,verifiedBest};
}
function normalizeProgress(input,sourceVersion) {
  if(sourceVersion!==3){
    const old=normalizeState(input,sourceVersion===1);
    return {...old,qaFixture:old.certName==='Zsh Academy QA - Sample (TEST ONLY)',attempts:[],historicalScores:{latest:old.quizScores,best:old.bestPasses}};
  }
  if(!input||input.version!==3||!Array.isArray(input.attempts)||!input.historicalScores||typeof input.historicalScores!=='object')throw Error('Invalid version 3 record');
  const ids=new Set(),attempts=input.attempts.map(a=>{const v=validateAttempt(a);if(ids.has(v.id))throw Error('Duplicate assessment ID');ids.add(v.id);return v;});
  const historical=reconcileScores(input.historicalScores,[]);
  const scores=reconcileScores({latest:historical.latest,best:historical.best},attempts);
  const old=normalizeState({...input,version:2,quizScores:scores.latest,bestPasses:scores.best});
  return {...old,qaFixture:input.qaFixture===true||old.certName==='Zsh Academy QA - Sample (TEST ONLY)',attempts,historicalScores:{latest:historical.latest,best:historical.best}};
}
let storageWritable = true;
// Strict mode is enabled only within a browser persistence transaction.
let strictPersistence = false;
function requireCoordinatedWrite(){if(typeof progressLockHeld!=='undefined'&&!progressLockHeld&&typeof document!=='undefined')throw Error('Progress write requires the shared browser transaction.');}
function announceStorage(message) {
  STATE.storageNotice = message;
  if (typeof document !== 'undefined') {
    const notice = document.getElementById('storage-notice');
    if (notice) {notice.textContent = message; notice.hidden = !message;}
  }
}
function progressRecord(){
  return {version:3,completedLevels:[...STATE.completedLevels],historicalScores:STATE.historicalScores,
    attempts:STATE.attempts,legacyReview:STATE.legacyReview,certName:STATE.certName,completedAt:STATE.completedAt,...(STATE.qaFixture?{qaFixture:true}:{})};
}
function saveState() {
  requireCoordinatedWrite();
  if (!storageWritable){if(strictPersistence)throw Error('Stored progress must be recovered first.');return false;}
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(progressRecord()));
    return true;
  } catch(e) { announceStorage('Progress could not be saved. Keep this tab open; browser storage is unavailable.'); if(strictPersistence)throw Error(STATE.storageNotice);return false; }
}
function loadState() {
  try {
    const current=localStorage.getItem(STATE_KEY);
    const previous=current===null?localStorage.getItem(PREVIOUS_STATE_KEY):null;
    const legacy=current===null&&previous===null?localStorage.getItem(LEGACY_STATE_KEY):null;
    const raw=current??previous??legacy;
    if(raw===null){Object.assign(STATE,{completedLevels:new Set(),quizScores:{},bestPasses:{},legacyReview:[],qaFixture:false,attempts:[],historicalScores:{latest:{},best:{}},certName:'',completedAt:null});return;}
    Object.assign(STATE,normalizeProgress(JSON.parse(raw),current!==null?3:previous!==null?2:1));
    if(STATE.legacyReview.length)announceStorage('Some historical completion records lack a recorded passing score. Original progress is preserved; review these levels before certificate issuance.');
    if(current===null)saveState();
  }catch(e){storageWritable=false;announceStorage('Stored progress could not be read. Existing records have not been overwritten; new progress is temporary.');}
}
function recordAssessment(attempt) {
  const result=validateAttempt(attempt);
  const existing=STATE.attempts.find(a=>a.id===result.id);
  if(existing){if(JSON.stringify(existing)!==JSON.stringify(result))throw Error('Conflicting assessment ID');return existing;}
  STATE.attempts.push(result);
  const scores=reconcileScores(STATE.historicalScores,STATE.attempts);
  STATE.quizScores=scores.latest;STATE.bestPasses=scores.best;
  saveState();return result;
}
function getAssessmentSummary(){
  const scores=reconcileScores(STATE.historicalScores,STATE.attempts);
  return {attemptCount:STATE.attempts.length,passedAttempts:STATE.attempts.filter(a=>a.passed).length,
    answeredQuestionCount:new Set(STATE.attempts.flatMap(a=>a.answers.map(r=>r.questionId))).size,
    levels:LEVELS.map(l=>({id:l.id,latest:scores.latest[l.id]??null,best:scores.best[l.id]??null,
      evidenceBest:scores.verifiedBest[l.id]??null,
      bestObserved:[STATE.historicalScores.latest[l.id],STATE.historicalScores.best[l.id],...STATE.attempts.filter(a=>a.level===l.id)].filter(Boolean).reduce((best,a)=>!best||a.score/a.total>best.score/best.total?{score:a.score,total:a.total,passed:a.passed}:best,null),
      historical:STATE.historicalScores.latest[l.id]??null,
      attempts:STATE.attempts.filter(a=>a.level===l.id).length,complete:STATE.completedLevels.has(l.id)}))};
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
