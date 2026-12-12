import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=['content/curriculum.js','content/quizzes.js','content/learning.js','app/state.js','app/learning.js'].map(read).join('\n');
const run=new Function('localStorage',source+'\nreturn {TOPICS,QUIZZES,QUESTION_POOLS,LESSON_PRACTICE,LEARNING,loadLearning,saveLearning,visitLesson,finishLesson,practiceAnswer,resumeTopic,makeAttempt,rememberAttempt,normalizeLearning};');
const records=new Map([['zsh-academy-state-v2','original']]);const storage={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)};
let a=run(storage);a.loadLearning();assert.equal(a.TOPICS.length,18);assert.equal(Object.keys(a.LESSON_PRACTICE).length,18);assert.equal(Object.values(a.QUIZZES).flat().length,28);
assert.equal(a.resumeTopic(),a.TOPICS[0].id);assert.equal(a.visitLesson('bad'),false);assert.equal(a.finishLesson('bad'),false);
for(const t of a.TOPICS){const p=a.LESSON_PRACTICE[t.id];assert.ok(p.objective&&p.prompt&&p.feedback);assert.ok(p.lab?.task&&p.lab?.expected);assert.equal(a.practiceAnswer(t.id,'incorrect').ok,false);assert.equal(a.practiceAnswer(t.id,p.answer).ok,true);assert.equal(a.visitLesson(t.id),true);assert.equal(a.finishLesson(t.id),true);a.finishLesson(t.id);}
assert.equal(a.LEARNING.completed.length,18);assert.equal(a.LEARNING.practiced.length,18);assert.equal(records.get('zsh-academy-state-v2'),'original');
const ids=new Set();for(let l=0;l<7;l++){const bank=a.QUESTION_POOLS[l];assert.equal(bank.length,15);for(const q of bank){assert.ok(!ids.has(q.id));ids.add(q.id);assert.equal(q.opts.length,4);assert.equal(new Set(q.opts).size,4);assert.ok(a.TOPICS.some(t=>t.id===q.topicId&&t.level===l));assert.ok(q.exp&&q.source);}
for(let trial=0;trial<20;trial++){const previous=new Set(a.LEARNING.recent[l]||[]);const qs=a.makeAttempt(l);assert.equal(qs.length,4);assert.equal(new Set(qs.map(q=>q.id)).size,4);for(const q of qs){const original=bank.find(x=>x.id===q.id);assert.ok(!previous.has(q.id));assert.equal(q.opts[q.ans],original.opts[original.ans]);}a.rememberAttempt(l,qs);}
}
assert.equal(ids.size,105);a=run(storage);a.loadLearning();assert.equal(a.LEARNING.completed.length,18);assert.equal(a.LEARNING.practiced.length,18);assert.equal(a.resumeTopic(),'zsh-modules');assert.equal(a.LEARNING.recent[6].length,4);
const bad=new Map([['zsh-academy-learning-v1','invalid']]);const b=run({getItem:k=>bad.get(k)??null,setItem:(k,v)=>bad.set(k,v)});b.loadLearning();assert.equal(b.saveLearning(),false);assert.equal(bad.get('zsh-academy-learning-v1'),'invalid');
const denied=run({getItem:()=>null,setItem:()=>{throw Error('quota')}});assert.equal(denied.saveLearning(),false);assert.ok(denied.LEARNING.notice);
assert.deepEqual(a.normalizeLearning({version:1,completed:['bad','variables','variables'],practiced:[null],lastTopic:'bad'}).completed,['variables']);
console.log('PASS phase 3: 18 objectives/exercises, 105 pool questions, 140 randomized attempts, answer remapping, no adjacent attempt overlap, resume, storage and legacy isolation.');
