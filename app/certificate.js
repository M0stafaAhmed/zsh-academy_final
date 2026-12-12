'use strict';
const CERT_POLICY='ZSH-COMPLETION-1';
function certificateStatus(state=STATE,learning=LEARNING){
 const attempts=state.attempts.map(validateAttempt),scores=reconcileScores(state.historicalScores,attempts);
 const levels=LEVELS.map(l=>({id:l.id,label:l.label,complete:state.completedLevels.has(l.id),score:scores.best[l.id]??null,evidence:Boolean(scores.verifiedBest[l.id])&&scores.verifiedBest[l.id].score===scores.best[l.id]?.score}));
 const complete=levels.filter(l=>l.complete&&l.score?.passed).length;
 const eligible=complete===LEVELS.length;
 return {eligible,qa:state.qaFixture===true||state.certName==='Zsh Academy QA - Sample (TEST ONLY)',complete,levels,lessons:learning.completed.length,exercises:learning.practiced.length,lessonTotal:TOPICS.length,attemptCount:attempts.length,coverage:new Set(attempts.flatMap(a=>a.answers.map(r=>r.questionId))).size,questionTotal:QUESTION_POOLS.flat().length,average:eligible?Math.round(1000*levels.reduce((n,l)=>n+l.score.score/l.score.total,0)/levels.length)/10:null,completedAt:state.completedAt??null};
}
function certificateName(value){
 if(typeof value!=='string')return null;const n=value.normalize('NFC').trim().replace(/\s+/gu,' ');
 return [...n].length>=2&&[...n].length<=100&&/\p{L}/u.test(n)&&!/[\p{Cc}\p{Cf}<>]/u.test(n)?n:null;
}
async function makeCertificateRecord(status,value,now=new Date()){
 const name=certificateName(value);if(!name)throw Error('Enter a valid name (2–100 characters).');
 if(!status.eligible)throw Error('Complete all seven mastery levels first.');
 const date=now.toISOString().slice(0,10);
 const summary=JSON.stringify([CERT_POLICY,status.qa,name,date,status.completedAt,status.lessons,status.exercises,status.levels.map(l=>[l.id,l.score.score,l.score.total,l.evidence])]);
 const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(summary)));
 const reference=(status.qa?'ZSH-QA-':'ZSH-')+Array.from(hash.slice(0,10),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase().match(/.{1,5}/g).join('-');
 return {...status,name,date,reference,policy:CERT_POLICY};
}
function certificateQR(record){
 if(record.lookupUrl)return record.lookupUrl;
 return [record.qa?'Zsh Academy SYNTHETIC QA — NOT VALID FOR COMPLETION':'Zsh Academy local completion record',record.reference,'Generated '+record.date,'Levels '+record.complete+'/'+LEVELS.length,'Best-score average '+record.average+'%','Policy '+record.policy,'Learner-generated; not independently verified'].join('\n');
}
const CERT_W=1400,CERT_H=990,CERT_PAGE=[841.89,595.28];
function paintCertificate(canvas,status,record=null,scale=1,qr=null){
 canvas.width=Math.round(CERT_W*scale);canvas.height=Math.round(CERT_H*scale);
 const c=canvas.getContext('2d');if(!c)throw Error('Canvas rendering is unavailable.');
 c.scale(canvas.width/CERT_W,canvas.height/CERT_H);
 const ink='#13272b',mint='#096b51',muted='#526c65',paper='#f5f5ef',border='#a9c9bb',red='#a12636';
 const sans='Arial, system-ui, sans-serif',serif='Georgia, "Times New Roman", serif',mono='monospace';
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(x,y,x2,y2,color=border,width=1.5){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 function text(t,x,y,size,color=ink,weight=400,align='left',font=sans,max=undefined){c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';if(max)c.fillText(String(t),x,y,max);else c.fillText(String(t),x,y)}
 function fit(t,size,max,font){while(size>18){c.font='600 '+size+'px '+font;if(c.measureText(t).width<=max)break;size--}return size}
 rect(0,0,CERT_W,CERT_H,paper);rect(0,0,CERT_W,18,ink);rect(0,972,CERT_W,18,ink);
 c.strokeStyle=mint;c.lineWidth=3;c.strokeRect(30,32,1340,926);c.strokeStyle=border;c.lineWidth=1;c.strokeRect(42,44,1316,902);
 rect(78,78,64,64,ink);c.strokeStyle='#72e0b7';c.lineWidth=5;c.beginPath();c.moveTo(92,93);c.lineTo(127,93);c.lineTo(94,127);c.lineTo(127,127);c.stroke();
 text('ZSH MASTERY ACADEMY',161,103,29,ink,700);text('SHELL ENGINEERING / LEARNING PROGRAM',162,130,15,muted,600,'left',mono);
 c.strokeStyle=mint;c.lineWidth=4;c.beginPath();SIGNAL_POINTS.forEach(([x,y],i)=>{const xx=940+(x-10)*1.08,yy=78+(y-58)*.62;i?c.lineTo(xx,yy):c.moveTo(xx,yy)});c.stroke();
 line(78,160,1322,160);
 text(status.qa?'SAMPLE CERTIFICATE OF COMPLETION':'CERTIFICATE OF COMPLETION',700,231,49,ink,500,'center',serif,1210);
 text('PRESENTED TO',700,278,17,muted,700,'center');
 const name=record?.name??'Your name';text(name,700,363,fit(name,62,1170,serif),mint,600,'center',serif,1170);
 line(220,395,1180,395,mint);
 text(status.qa?'Synthetic learning record for development testing only':'For completing the Zsh Mastery Academy learning path',700,448,26,ink,400,'center',sans,1230);
 text('Shell fundamentals, scripting and security automation',700,484,24,ink,500,'center');
 text('Three curriculum branches  /  Seven mastery levels  /  Self-paced learning',700,523,18,muted,400,'center');
 const metrics=[['LESSONS COMPLETED',status.lessons+'/'+status.lessonTotal],['MASTERY LEVELS',status.complete+'/'+LEVELS.length],['BEST PASSING SCORE AVERAGE',status.average===null?'—':status.average+'%']];
 metrics.forEach(([label,value],i)=>{const x=78+421*i;rect(x,561,402,110,'#e3eee6');rect(x,561,6,110,mint);text(value,x+24,610,38,mint,700);text(label,x+24,647,15,muted,700,'left',sans,350)});
 line(78,700,1322,700);
 text('COMPLETION DATE',78,734,15,muted,700);text(status.completedAt?status.completedAt.slice(0,10):'Not recorded',78,770,25,ink,600);
 text(record?.lookupUrl?'CERTIFICATE REFERENCE':'LOCAL CERTIFICATE REFERENCE',78,809,15,muted,700);text(record?.reference??'ZSH-XXXXX-XXXXX-XXXXX-XXXXX',78,842,21,ink,600,'left',mono,600);
 text('GENERATED ON (UTC)',696,734,15,muted,700);text(record?.date??'YYYY-MM-DD',696,770,25,ink,600);
 text('75% minimum per mastery assessment',696,809,18,mint,600,'left',sans,414);
 text('Identity and results not independently verified.',696,840,15,muted,400,'left',sans,414);
 if(qr){const count=qr.modules.size,unit=Math.floor(150/(count+8)),size=(count+8)*unit,x=1245-size/2,y=715;rect(x,y,size,size,'#fff');for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(qr.modules.get(row,col))rect(x+(col+4)*unit,y+(row+4)*unit,unit,unit,ink);text(record?.lookupUrl?'Verify online':'Local record',1245,882,14,muted,600,'center')}
 else{c.strokeStyle=border;c.strokeRect(1170,722,150,150);text('QR PREVIEW',1245,802,15,muted,600,'center')}
 line(78,899,1322,899);
 if(!status.qa)text(record?'Independent, non-accredited learning record. Not a vendor-issued certification.':'DESIGN PREVIEW — NOT AN ISSUED CERTIFICATE',700,931,18,muted,700,'center');
 return canvas;
}
let certificateVendorPromise=null;
function loadCertificateVendor(){return certificateVendorPromise??=(import('./certificate-vendor.js').catch(e=>{certificateVendorPromise=null;throw e}));}
async function certificatePDF(record,vendor){
 const canvas=document.createElement('canvas');paintCertificate(canvas,record,record,2.5,vendor.QRCode.create(certificateQR(record),{errorCorrectionLevel:'M'}));
 const png=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not render certificate.')),'image/png'));
 const pdf=await vendor.PDFDocument.create();pdf.setTitle(record.qa?'Zsh Academy Sample Certificate — QA Only':'Zsh Academy Certificate of Completion');pdf.setAuthor('Zsh Mastery Academy learner workspace');pdf.setSubject(record.qa?'Synthetic QA only — not valid for completion':'Learner-generated non-accredited learning record; identity and results not independently verified');pdf.setKeywords([record.reference,CERT_POLICY,record.qa?'SYNTHETIC QA':'LOCAL RECORD']);pdf.setLanguage('en');
 const page=pdf.addPage(CERT_PAGE);page.drawImage(await pdf.embedPng(await png.arrayBuffer()),{x:0,y:0,width:CERT_PAGE[0],height:CERT_PAGE[1]});return pdf.save();
}
function renderCertificate(){
 const page=$('#page-certificate'),status=certificateStatus(),eligible=status.eligible&&storageWritable&&learningWritable,previewEpoch=progressEpoch;
 page.innerHTML='<header class="dash-title"><span class="eyebrow">ZSH / YOUR ACHIEVEMENT</span><h1>Certificate of completion</h1><p>Personalize and download a standalone A4 landscape learning record.</p></header>'+(status.qa?'<p class="qa-notice">SYNTHETIC QA PROFILE — any downloaded PDF is a marked sample.</p>':'')+'<div class="cert-engine-layout"><section class="progress-panel"><h2>Completion requirements</h2><p id="certificate-state">'+(eligible?(status.qa?'QA eligible — sample only':'Eligible'):status.eligible?'Storage recovery required':'In progress')+'</p><progress max="7" value="'+status.complete+'"></progress><div class="cert-checks">'+status.levels.map(l=>'<div><strong>'+escHtml(l.label)+'</strong><span>'+ (l.complete&&l.score?.passed?'✓ Complete':'Remaining')+' · '+(l.score?l.score.score+'/'+l.score.total:'—')+'</span><small>'+ (l.evidence?'Answer-backed best score':l.score?'Historical score only':'No passing score')+'</small></div>').join('')+'</div><p>7 levels · 75% minimum per assessment. Lessons and exercises are recorded statistics, not additional eligibility gates.</p><a href="#progress">View learning statistics →</a></section><section class="progress-panel cert-engine-preview"><h2>Certificate preview</h2><canvas id="cert-canvas" role="img" aria-label="Certificate design preview"></canvas><p id="cert-preview-caption">Design preview — not issued.</p><form id="cert-form" '+(eligible?'':'hidden')+'><label for="cert-name-input">Name on certificate</label><input id="cert-name-input" maxlength="100" autocomplete="name" placeholder="Your full name"><label class="cert-ack"><input id="cert-ack" type="checkbox"> I understand this is a learner-generated, non-accredited record'+(status.qa?' and a synthetic QA sample':'')+'.</label><label class="cert-ack"><input id="cert-register" type="checkbox"> Register online so anyone with the QR link can view my name and completion summary. Optional.</label><button id="cert-download" class="primary-action" type="submit" disabled>Download certificate PDF</button></form><p id="cert-status" role="status"></p></section></div><section class="progress-panel"><h2>About this certificate</h2><p>Local completion record only. Choose optional registration for a scannable verification URL. Otherwise the QR contains a local summary. No learning history or raw answers are uploaded. Historical answer evidence cannot be reconstructed.</p></section>';
 const canvas=$('#cert-canvas'),name=$('#cert-name-input'),ack=$('#cert-ack'),button=$('#cert-download'),form=$('#cert-form'),caption=$('#cert-preview-caption'),message=$('#cert-status');
 name.value=certificateName(STATE.certName)??'';let generation=0,busy=false;
 function controls(){button.disabled=busy||!eligible||!certificateName(name.value)||!ack.checked}
 async function preview(){
  const token=++generation;controls();message.textContent='';paintCertificate(canvas,status);
  if(!eligible||!certificateName(name.value))return;
  try{const record=await makeCertificateRecord(status,name.value),vendor=await loadCertificateVendor();if(token!==generation||!canvas.isConnected)return;paintCertificate(canvas,status,record,1,vendor.QRCode.create(certificateQR(record),{errorCorrectionLevel:'M'}));canvas.setAttribute('aria-label',(status.qa?'Synthetic QA sample for ':'Personalized certificate for ')+record.name);caption.textContent='Personalized preview · '+record.reference;}
  catch(e){if(token===generation&&canvas.isConnected)message.textContent=e.message||'Preview unavailable.';}
 }
 name.oninput=()=>{caption.textContent='Design preview — not issued.';canvas.setAttribute('aria-label','Certificate design preview');void preview()};ack.onchange=controls;const register=$('#cert-register');register.onchange=()=>{button.textContent=register.checked?'Register and download PDF':'Download certificate PDF'};
 form.onsubmit=async e=>{e.preventDefault();if(busy||!eligible||!ack.checked||!certificateName(name.value))return;busy=true;controls();message.textContent='Generating PDF…';try{const fresh=await progressTransaction(()=>certificateStatus(),{expectedEpoch:previewEpoch});if(fresh.qa!==status.qa)throw Error('Profile changed. Reopen the certificate page.');let record=await makeCertificateRecord(fresh,name.value);
 if(register.checked){
  const response=await fetch('/api/certificates',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true,reference:record.reference,name:record.name,policy:record.policy,qa:record.qa,lessons:record.lessons,exercises:record.exercises,levels:record.complete,results:record.levels.map(l=>({id:l.id,correct:l.score.score,total:l.score.total}))})});
  if(response.status===429)throw Error('Too many registry requests. Wait a minute, or uncheck registration to download locally.');
  const result=await response.json();if(!response.ok)throw Error(result.error||'Registration failed. Uncheck registration to download locally.');
  const lookup=new URL(result.lookupUrl);if(lookup.protocol!=='https:'||!['zsh-mastery-academy.vercel.app','zsh-mastery-academy-git-dev-academy-foundation-m0stafaahmed.vercel.app'].includes(lookup.hostname)||lookup.pathname!=='/verify/'||! /^[a-f0-9]{32}$/.test(lookup.searchParams.get('id')||''))throw Error('Invalid registry response.');
  record={...record,lookupUrl:lookup.href};
 }
 const vendor=await loadCertificateVendor(),bytes=await certificatePDF(record,vendor);if(!canvas.isConnected)return;const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=record.reference+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);message.textContent=record.lookupUrl?'Registered PDF downloaded. Scan the QR to open the online record.':record.qa?'Sample PDF downloaded.':'Certificate PDF downloaded.';}catch(e){message.textContent=e.message||'PDF generation failed.';}finally{busy=false;controls();}};
 void preview();
}
