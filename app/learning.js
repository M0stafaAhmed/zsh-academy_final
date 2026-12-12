'use strict';
// Separate additive learner record; existing certificate and score schema remain untouched.
const LEARNING_KEY = 'zsh-academy-learning-v1';
const LEARNING = {completed:[], practiced:[], lastTopic:null, recent:{}, notice:''};
let learningWritable = true;
const hasTopic = id => typeof id==='string' && TOPICS.some(t=>t.id===id);
function normalizeLearning(input) {
  if (!input || input.version!==1 || typeof input!=='object') throw Error('Unsupported learning record');
  const ids=a=>[...new Set(Array.isArray(a)?a.filter(hasTopic):[])];
  const recent={};
  for(const l of LEVELS) {
    const valid=new Set(QUESTION_POOLS[l.id].map(q=>q.id));
    recent[l.id]=[...new Set(Array.isArray(input.recent?.[l.id])?input.recent[l.id].filter(id=>valid.has(id)):[])].slice(-4);
  }
  return {completed:ids(input.completed),practiced:ids(input.practiced),lastTopic:hasTopic(input.lastTopic)?input.lastTopic:null,recent};
}
function loadLearning() {
  try { const raw=localStorage.getItem(LEARNING_KEY);if(raw!==null)Object.assign(LEARNING,normalizeLearning(JSON.parse(raw)));else Object.assign(LEARNING,{completed:[],practiced:[],lastTopic:null,recent:{}}); }
  catch(e){learningWritable=false;LEARNING.notice='Learning progress could not be read. Existing record preserved; changes are temporary.';}
}
function saveLearning() {
  requireCoordinatedWrite();
  if(!learningWritable){if(strictPersistence)throw Error('Stored learning progress must be recovered first.');return false;}
  try { localStorage.setItem(LEARNING_KEY,JSON.stringify({version:1,completed:LEARNING.completed,practiced:LEARNING.practiced,lastTopic:LEARNING.lastTopic,recent:LEARNING.recent}));return true; }
  catch(e){LEARNING.notice='Learning progress could not be saved. Retry before closing this tab.';if(strictPersistence)throw Error(LEARNING.notice);return false;}
}
function visitLesson(id){if(!hasTopic(id))return false;LEARNING.lastTopic=id;saveLearning();return true;}
function finishLesson(id){if(!hasTopic(id))return false;if(!LEARNING.completed.includes(id))LEARNING.completed.push(id);saveLearning();return true;}
function practiceAnswer(id,answer){const p=LESSON_PRACTICE[id];if(!hasTopic(id)||!p||typeof answer!=='string')return null;const ok=answer.trim().toLowerCase()===p.answer.toLowerCase();if(ok&&!LEARNING.practiced.includes(id)){LEARNING.practiced.push(id);saveLearning();}return {ok,feedback:p.feedback,expected:p.answer};}
function resumeTopic(){return LEARNING.lastTopic||TOPICS.find(t=>!LEARNING.completed.includes(t.id))?.id||TOPICS[0].id;}
function shuffled(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function makeAttempt(level,random=Math.random){
  const pool=QUESTION_POOLS[level];if(!Array.isArray(pool)||pool.length<4)return [];
  const recent=new Set(LEARNING.recent[level]||[]);
  const chosen=shuffled(pool.filter(q=>!recent.has(q.id)),random).concat(shuffled(pool.filter(q=>recent.has(q.id)),random)).slice(0,4);
  return chosen.map(q=>{const order=shuffled(q.opts.map((_,i)=>i),random);return {...q,opts:order.map(i=>q.opts[i]),ans:order.indexOf(q.ans),optionOrder:order};});
}
function rememberAttempt(level,questions){LEARNING.recent[level]=questions.map(q=>q.id);saveLearning();}
