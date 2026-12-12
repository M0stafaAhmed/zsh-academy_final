
function showProgress(){
 STATE.currentTopic=null;setPageClass('show-progress');if(innerWidth<=700)setSidebarOpen(false);
 updateSidebarProgress();updateBreadcrumb({title:'Progress',level:null});renderProgress();window.scrollTo(0,0);
}
function renderProgress(){
 const s=getAssessmentSummary(),scored=s.levels.filter(l=>l.bestObserved),average=scored.length?Math.round(scored.reduce((n,l)=>n+100*l.bestObserved.score/l.bestObserved.total,0)/scored.length)+'%':'—';
 const metric=(v,label)=>'<div class="learning-metric"><span>'+label+'</span><strong>'+v+'</strong></div>';
 const score=a=>a?a.score+'/'+a.total:'—';
 const page=$('#page-progress');
 page.innerHTML=(STATE.qaFixture?'<p class="qa-notice" role="note">SYNTHETIC QA PROFILE — not actual educational achievements.</p>':'')+'<header class="dash-title"><span class="eyebrow">ZSH / LEARNING ANALYTICS</span><h1>Your progress</h1><p>Your learning record stays on this device. Export it to continue elsewhere.</p></header><div class="metric-grid">'+metric(getTotalProgress()+'%','Mastery completion')+metric(LEARNING.completed.length+'/'+TOPICS.length,'Lessons')+metric(LEARNING.practiced.length+'/'+TOPICS.length,'Exercises')+metric(s.attemptCount,'Recorded assessments')+metric(s.passedAttempts,'Passing attempts')+metric(average,'Average best observed score')+'</div><section class="progress-panel"><h2>Mastery performance</h2><p>'+s.answeredQuestionCount+' of '+QUESTION_POOLS.flat().length+' unique questions answered in retained evidence. Historical answer coverage is unknown.</p><div class="progress-levels">'+s.levels.map(l=>'<article><div><strong>'+escHtml(LEVELS.find(x=>x.id===l.id).label)+'</strong><small>'+ (l.complete?'Complete':'In progress')+' · '+l.attempts+' recorded attempts'+(l.historical?' · Historical scores retained':'')+'</small></div><progress max="100" value="'+(l.bestObserved?100*l.bestObserved.score/l.bestObserved.total:0)+'"></progress><span>Best '+score(l.bestObserved)+' · Latest '+score(l.latest)+'</span></article>').join('')+'</div></section><section class="progress-panel"><h2>Assessment history</h2><p>New submitted attempts include answer evidence. Historical scores are not reconstructed.</p><div class="progress-history">'+(STATE.attempts.length?[...STATE.attempts].reverse().map(a=>'<details><summary>'+escHtml(LEVELS.find(l=>l.id===a.level).label)+' · '+a.score+'/'+a.total+' · '+(a.passed?'Pass':'Fail')+' · '+escHtml(new Date(a.submittedAt).toLocaleString())+'</summary><p>'+a.answers.length+' recorded responses · '+escHtml(a.edition)+'</p></details>').join(''):'<p>No answer-backed attempts yet.</p>')+'</div></section><section class="progress-panel"><h2>Portable progress</h2><p>Export both learner records. Optional passphrase encryption protects confidentiality; a checksum detects corruption, not authenticity.</p><div class="progress-actions"><button class="primary-action" id="progress-export">Export backup</button><button class="secondary-action" id="progress-import">Import backup</button><button class="secondary-action" id="progress-rollback">Undo last restore</button></div><p id="progress-status" role="status"></p></section>';
 $('#progress-export').onclick=()=>openProgressDialog('export');
 $('#progress-import').onclick=()=>openProgressDialog('import');
 $('#progress-rollback').onclick=()=>openProgressDialog('rollback');
}
function openProgressDialog(mode){
 const d=$('#progress-dialog'),form=$('#progress-form');
 d.dataset.mode=mode;
 let incoming=null,expected=null,busy=false;
 const status=$('#progress-dialog-status'),submit=$('#progress-submit');
 form.reset();status.textContent='';$('#progress-preview').textContent='';$('#progress-title').textContent={export:'Export progress',import:'Restore progress',rollback:'Undo last restore'}[mode];
 $('#progress-file-row').hidden=mode!=='import';$('#progress-password-row').hidden=mode==='rollback';$('#progress-password').required=false;
 submit.textContent=mode==='export'?'Download backup':mode==='import'?'Validate and preview':'Restore previous record';
 const file=$('#progress-file'),password=$('#progress-password');
 function resetPreview(){incoming=null;expected=null;$('#progress-preview').textContent='';submit.textContent='Validate and preview';}
 file.onchange=()=>{if(mode==='import')resetPreview();};password.oninput=()=>{if(mode==='import')resetPreview();};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;busy=true;submit.disabled=true;file.disabled=true;password.disabled=true;status.textContent='';
  try{
   if(mode==='export'){
    const data=await progressTransaction(()=>portableProgress(),{acceptNewEpoch:true});const bytes=await AcademyBackup.encodeBackup(data,password.value);
    const url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download='zsh-academy-'+new Date().toISOString().slice(0,10)+'.zshacademy';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);d.close();$('#progress-status').textContent='Backup downloaded.';
   }else if(mode==='import'&&!incoming){
    const selected=file.files[0];if(!selected||selected.size>AcademyBackup.MAX_FILE)throw Error('Select a supported backup file.');
    const info=await AcademyBackup.inspectBackup(new Uint8Array(await selected.arrayBuffer()));incoming=validatePortable(await AcademyBackup.decodeBackup(info,password.value));expected=await progressTransaction(()=>({snapshot:rawProgress(),epoch:progressEpoch}),{acceptNewEpoch:true});
    $('#progress-preview').textContent=(incoming.progress.qaFixture?'SYNTHETIC QA PROFILE — not actual educational achievements. ':'')+'Incoming: '+incoming.progress.completedLevels.length+'/7 levels, '+incoming.learning.completed.length+'/18 lessons, '+incoming.progress.attempts.length+' answer-backed attempts. Current: '+STATE.completedLevels.size+'/7 levels, '+LEARNING.completed.length+'/18 lessons. Restore replaces both records; previous stored progress is retained for undo. Close other Academy tabs before restoring.';
    submit.textContent='Confirm replacement';status.textContent='Validated locally. Review before confirming.';
   }else if(mode==='import'){
    await progressTransaction(()=>restorePortable(incoming,expected.snapshot),{expectedEpoch:expected.epoch});d.close();location.reload();
   }else{
    await progressTransaction(()=>rollbackPortable(expected.snapshot),{expectedEpoch:expected.epoch});d.close();location.reload();
   }
  }catch(err){status.textContent=err.message||'Operation failed.';if(mode==='import')resetPreview();}
  finally{busy=false;submit.disabled=false;file.disabled=false;password.disabled=false;}
 };
 d.oncancel=e=>{if(busy)e.preventDefault();};$('#progress-cancel').onclick=()=>{if(!busy)d.close();};d.onclose=()=>{password.value='';incoming=null;expected=null;};d.showModal();
 if(mode==='rollback'){submit.disabled=true;void progressTransaction(()=>({snapshot:rawProgress(),epoch:progressEpoch}),{acceptNewEpoch:true}).then(value=>{if(d.open&&d.dataset.mode===mode){expected=value;submit.disabled=false;$('#progress-preview').textContent='Undo replaces the current records with the pre-restore snapshot.';}}).catch(err=>{status.textContent=err.message;});}
}
