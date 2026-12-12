import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=['content/curriculum.js','content/quizzes.js','content/learning.js','app/state.js','app/learning.js','app/backup.js'].map(read).join('\n');
const map=new Map();const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
const api=new Function('localStorage',source+'\nreturn {AcademyBackup,portableProgress,validatePortable,restorePortable,rollbackPortable,rawProgress,recoverRestore,replaceProgress,STATE_KEY,LEARNING_KEY,RESTORE_KEY,finishLesson,saveState};')(storage);
api.finishLesson('terminal-basics');api.saveState();const original=api.portableProgress(),before=api.rawProgress();
for(const pass of ['', 'QA-passphrase-2026']){
 const bytes=await api.AcademyBackup.encodeBackup(original,pass);const info=await api.AcademyBackup.inspectBackup(bytes);
 assert.equal(info.encrypted,Boolean(pass));assert.ok(info.metadata.notice.includes('ACADEMIC RECORD INTEGRITY POLICY'));assert.ok(info.metadata.notice.includes('Zsh Academy'));
 assert.deepEqual(api.validatePortable(await api.AcademyBackup.decodeBackup(info,pass)),original);
 if(pass)await assert.rejects(api.AcademyBackup.decodeBackup(info,'wrong-password'));
 const broken=bytes.slice();broken[broken.length-33]^=1;await assert.rejects(api.AcademyBackup.inspectBackup(broken));
 await assert.rejects(api.AcademyBackup.inspectBackup(bytes.slice(0,20)));
}
assert.throws(()=>api.validatePortable({...original,learning:{...original.learning,completed:['unknown']}}));
assert.throws(()=>api.validatePortable({...original,progress:{...original.progress,completedLevels:[0]}}));
const next={...original,learning:{...original.learning,completed:[]}};
api.restorePortable(next,before);assert.deepEqual(JSON.parse(map.get(api.LEARNING_KEY)).completed,[]);
assert.throws(()=>api.restorePortable(original,before));api.rollbackPortable(api.rawProgress());assert.deepEqual(api.rawProgress(),before);
let fail=true;const fault={...storage,setItem(k,v){if(k===api.LEARNING_KEY&&fail){fail=false;throw Error('quota')}storage.setItem(k,v)}};
assert.throws(()=>api.restorePortable(next,before,fault));assert.deepEqual(api.rawProgress(),before);
map.set(api.RESTORE_KEY,JSON.stringify({version:1,pending:true,before}));map.set(api.LEARNING_KEY,JSON.stringify(next.learning));api.recoverRestore();assert.deepEqual(api.rawProgress(),before);
await assert.rejects(api.AcademyBackup.encodeBackup(original,'short'));
console.log('PASS phase 4B: protected and plain round trips, exact notice, corrupt/truncated backup rejection, wrong password, strict schema, stale preview rejection, rollback, injected write failure and interrupted restore recovery');
