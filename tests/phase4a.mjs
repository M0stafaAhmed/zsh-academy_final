import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=['content/curriculum.js','content/quizzes.js','content/learning.js','app/state.js','app/learning.js'].map(read).join('\n');
const run=new Function('localStorage',source+'\nreturn {STATE,LEARNING,QUESTION_POOLS,ASSESSMENT_EDITION,loadState,loadLearning,saveState,recordAssessment,validateAttempt,normalizeProgress,getAssessmentSummary,progressRecord,completeLevel,makeAttempt};');
const old=JSON.stringify({version:2,completedLevels:[0],quizScores:{0:{score:3,total:4,passed:true}},bestPasses:{0:{score:4,total:4,passed:true}},certName:'Legacy learner',completedAt:null});
const learn=JSON.stringify({version:1,completed:['terminal-basics'],practiced:['terminal-basics'],lastTopic:'terminal-basics',recent:{}});
const map=new Map([['zsh-academy-state-v2',old],['zsh-academy-learning-v1',learn]]);
const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
let a=run(storage);a.loadState();a.loadLearning();
assert.equal(a.STATE.completedLevels.size,1);assert.equal(a.STATE.attempts.length,0);assert.equal(a.STATE.bestPasses[0].score,4);assert.equal(a.getAssessmentSummary().levels[0].evidenceBest,null);
assert.equal(a.LEARNING.completed[0],'terminal-basics');assert.equal(map.get('zsh-academy-state-v2'),old);assert.equal(map.get('zsh-academy-learning-v1'),learn);
let serial=0;
function attempt(level,score){const questions=a.makeAttempt(level);return {id:'00000000-0000-4000-8000-'+String(++serial).padStart(12,'0'),edition:a.ASSESSMENT_EDITION,level,startedAt:'2026-01-01T00:00:00Z',submittedAt:'2026-01-01T00:01:00Z',answers:questions.map((q,i)=>({questionId:q.id,option:q.optionOrder[i<score?q.ans:(q.ans+1)%4]})),score,total:4,passed:score>=3};}
for(let l=0;l<7;l++){for(let score=0;score<=4;score++){const v=attempt(l,score);assert.equal(a.recordAssessment(v).score,score);assert.equal(a.recordAssessment(v).passed,score>=3);}}
assert.equal(a.STATE.attempts.length,35);assert.equal(a.getAssessmentSummary().passedAttempts,14);assert.equal(a.getAssessmentSummary().levels[0].best.score,4);
const good=attempt(0,3);
for(const invalid of [{...good,score:4},{...good,passed:false},{...good,edition:'unknown'},{...good,answers:[...good.answers.slice(0,3),good.answers[0]]},{...good,answers:good.answers.map(r=>({...r,option:99}))},{...good,submittedAt:'2025-01-01T00:00:00Z'}])assert.throws(()=>a.recordAssessment(invalid));
assert.equal(a.STATE.attempts.length,35);
a.recordAssessment(good);a.recordAssessment(good);assert.equal(a.STATE.attempts.length,36);
const bad=a.progressRecord();assert.throws(()=>a.normalizeProgress({...bad,attempts:[good,good]},3));
const stored=map.get('zsh-academy-state-v3');a=run(storage);a.loadState();assert.equal(a.STATE.attempts.length,36);assert.equal(a.STATE.bestPasses[0].score,4);assert.equal(a.STATE.completedLevels.size,1);
assert.equal(map.get('zsh-academy-state-v2'),old);assert.equal(map.get('zsh-academy-learning-v1'),learn);
const broken=new Map([['zsh-academy-state-v3','bad'],['zsh-academy-state-v2',old]]);const b=run({getItem:k=>broken.get(k)??null,setItem:(k,v)=>broken.set(k,v)});b.loadState();assert.equal(b.saveState(),false);assert.equal(broken.get('zsh-academy-state-v3'),'bad');
const denied=run({getItem:()=>null,setItem:()=>{throw Error('quota')}});denied.loadState();denied.recordAssessment(good);assert.ok(denied.STATE.storageNotice);assert.equal(denied.STATE.attempts.length,1);
assert.ok(stored);console.log('PASS phase 4A: migration, legacy evidence separation, all levels and score boundaries, shuffled answer mapping, invalid evidence, duplicate submission, reload, quota failure and preserved original records');

const failedOnly=run({getItem:()=>null,setItem:()=>{}});failedOnly.recordAssessment(attempt(1,2));assert.equal(failedOnly.getAssessmentSummary().levels[1].bestObserved.score,2);assert.equal(failedOnly.getAssessmentSummary().levels[1].best,null);
