import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const {TOPICS,QUIZZES}=new Function(read('content/curriculum.js')+'\n'+read('content/quizzes.js')+'\nreturn {TOPICS,QUIZZES}')();
const original=JSON.parse(read('docs/content-review.json'));
const applied=JSON.parse(read('docs/phase2-applied.json'));
assert.deepEqual(TOPICS.map(t=>t.id),original.topics.map(t=>t.id));
for(const t of TOPICS){const r=original.topics.find(x=>x.id===t.id);assert.ok(t.reviewPrerequisites);assert.deepEqual(t.sections.map(s=>s.heading),r.sections.map(s=>s.heading));for(const s of t.sections){assert.ok(s.review?.status&&s.review?.note);for(const src of s.review.sources)assert.ok(src.url.startsWith('https://'));}}
assert.equal(applied.sectionCorrections.length,18);assert.equal(applied.questionCorrections.length,9);
assert.equal(Object.values(QUIZZES).flat().length,28);
for(const qs of Object.values(QUIZZES))for(const q of qs){assert.ok(q.reviewStatus);assert.ok(Number.isInteger(q.ans)&&q.ans>=0&&q.ans<q.opts.length);assert.equal(new Set(q.opts).size,q.opts.length);}
assert.ok(QUIZZES[0][0].q.includes('equivalent'));assert.equal(QUIZZES[0][0].ans,2);
assert.ok(QUIZZES[6][3].q.includes('alias expansion'));assert.equal(QUIZZES[6][3].ans,0);
assert.ok(TOPICS.find(t=>t.id==='traps').sections[1].tip.includes('Do not run'));
assert.ok(TOPICS.find(t=>t.id==='setopt').sections[1].code.text.indexOf('emulate -R zsh')<TOPICS.find(t=>t.id==='setopt').sections[1].code.text.indexOf('setopt ERR_EXIT'));
assert.ok(read('script.js').includes('curriculum-review'));
console.log('PASS phase 2: 18 topics, 48 section notices, 28 assessment notices, 18 section and 9 question corrections, stable IDs, valid answer indices and historical-example warning.');
