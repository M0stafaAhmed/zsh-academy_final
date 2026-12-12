'use strict';
// All ordinary browser learner mutations, snapshots and replacements share one origin lock.
// The stored records and portable format remain unchanged; only the local journal gains an epoch.
const PROGRESS_LOCK='zsh-academy-progress-transaction-v1';
let progressLockHeld=false,progressEpoch,progressSyncTimer;
const progressLockAvailable=()=>typeof navigator!=='undefined'&&typeof navigator.locks?.request==='function';
function readProgressEpoch(){return readJournal()?.epoch??null;}
function refreshProgressLocked(){
 recoverRestore();
 loadState();loadLearning();
 if(!storageWritable||!learningWritable)throw Error('Stored progress needs recovery before changes can be saved.');
}
async function progressTransaction(operation,{expectedEpoch=progressEpoch,acceptNewEpoch=false}={}){
 if(!progressLockAvailable())throw Error('This browser does not support safe progress synchronization. Learning is read-only; use a supported HTTPS browser.');
 return navigator.locks.request(PROGRESS_LOCK,{mode:'exclusive'},()=>{
  progressLockHeld=true;strictPersistence=true;
  try{
   refreshProgressLocked();
   const actual=readProgressEpoch();progressEpoch=actual;
   if(!acceptNewEpoch&&expectedEpoch!==undefined&&actual!==expectedEpoch)throw Error('Progress was restored in another tab. Review the new profile and retry; an old assessment must be restarted.');
   const result=operation();
   if(result&&typeof result.then==='function')throw Error('Persistence operations must finish synchronously while locked.');
   progressEpoch=readProgressEpoch();
   return result;
  }catch(error){
   // A single localStorage setItem is atomic; discard failed in-memory changes.
   // If a restore was interrupted, its write-ahead journal handles recovery.
   try{refreshProgressLocked();progressEpoch=readProgressEpoch()}catch(_){}
   throw error;
  }finally{strictPersistence=false;progressLockHeld=false}
 });
}
function progressFailure(error){announceStorage(error?.message||'Progress could not be saved.');}
async function initializeProgress(){
 if(!progressLockAvailable()){
  storageWritable=false;learningWritable=false;loadState();loadLearning();
  progressFailure(Error('Safe progress synchronization is unavailable. Learning is read-only in this browser.'));return;
 }
 try{await progressTransaction(()=>null,{acceptNewEpoch:true});}
 catch(e){storageWritable=false;learningWritable=false;progressFailure(e);}
}
function updateSyncedProgressUI(){
 updateSidebarProgress();
 const topic=STATE.currentTopic,finish=document.getElementById('finish-lesson');
 if(topic&&finish&&!finish.dataset.saving){const done=LEARNING.completed.includes(topic);finish.disabled=done;finish.textContent=done?'Lesson complete':'Mark lesson complete';}
 if(document.body.classList.contains('show-progress')&&!document.getElementById('progress-dialog')?.open)renderProgress();
 // Do not destroy an active quiz, exercise response, or certificate name/consent form.
}
function installProgressSynchronization(){
 window.addEventListener('storage',event=>{
  if(event.key!==null&&![STATE_KEY,LEARNING_KEY,RESTORE_KEY].includes(event.key))return;
  clearTimeout(progressSyncTimer);
  progressSyncTimer=setTimeout(()=>{void progressTransaction(()=>null,{acceptNewEpoch:true}).then(updateSyncedProgressUI).catch(progressFailure)},30);
 });
}
