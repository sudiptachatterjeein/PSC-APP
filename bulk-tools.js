/* Catalyst bulk question import + analytics enhancements.
   Imports are stored in the signed-in user's own progress document / this device.
   This is NOT a shared administrator publishing system. */
let BULK_ROWS=[],BULK_ERRORS=[],BULK_XLSX_PROMISE=null;
function bulkSlug(s){return String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,38)||'general'}
function bulkNorm(s){return String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function bulkCsv(text){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];
  if(quoted){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}
  else if(c==='"')quoted=true;
  else if(c===','){row.push(cell);cell=''}
  else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell=''}
  else if(c!=='\r')cell+=c;
 }
 if(cell.length||row.length){row.push(cell);rows.push(row)}
 return rows.filter(r=>r.some(x=>String(x).trim()));
}
function bulkHeaderKey(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function bulkRowsFromMatrix(matrix){
 if(!matrix.length)return[];
 const headers=matrix[0].map(bulkHeaderKey),alias={subject:['subject','group','section'],topic:['topic','category','chapter'],question:['question','q','questiontext'],optiona:['optiona','a','option1'],optionb:['optionb','b','option2'],optionc:['optionc','c','option3'],optiond:['optiond','d','option4'],answer:['answer','correctanswer','key'],explanation:['explanation','solution','reason']};
 const idx={};Object.entries(alias).forEach(([k,alts])=>idx[k]=headers.findIndex(h=>alts.includes(h)));
 const get=(r,k)=>idx[k]>=0?String(r[idx[k]]??'').trim():'';
 return matrix.slice(1).map((r,i)=>({line:i+2,subject:get(r,'subject'),topic:get(r,'topic'),question:get(r,'question'),options:['optiona','optionb','optionc','optiond'].map(k=>get(r,k)),answer:get(r,'answer'),explanation:get(r,'explanation')}));
}
function bulkValidate(rows,defaultSubject,defaultTopic){
 const valid=[],errors=[],seen=new Set((DB||[]).map(q=>bulkNorm(q.c+'|'+q.q)));
 rows.forEach((r,i)=>{
  const subject=(r.subject||defaultSubject||'').trim(),topic=(r.topic||defaultTopic||'').trim(),q=(r.question||'').trim(),opts=(r.options||[]).map(x=>String(x||'').trim()),raw=String(r.answer||'').trim();
  const line=r.line||i+2;
  if(!subject||!topic||!q||opts.length!==4||opts.some(x=>!x)){errors.push('Row '+line+': subject, topic, question and all four options are required.');return}
  let a=-1;const up=raw.toUpperCase();
  if(['A','B','C','D'].includes(up))a='ABCD'.indexOf(up);
  else if(/^[1-4]$/.test(raw))a=+raw-1;
  else a=opts.findIndex(x=>bulkNorm(x)===bulkNorm(raw));
  if(a<0){errors.push('Row '+line+': answer must be A/B/C/D, 1/2/3/4, or exact option text.');return}
  const key=bulkNorm(topic+'|'+q);
  if(seen.has(key)){errors.push('Row '+line+': duplicate question skipped.');return}
  seen.add(key);valid.push({subject,topic,q,o:opts,a,explanation:String(r.explanation||'').trim(),line});
 });
 return{valid,errors};
}
function bulkImportCard(){
 return `<div class="card"><div class="row sp"><b>📥 Bulk MCQ import</b><span class="tag">Personal question bank</span></div>
 <p class="mu">Import multiple-choice questions from an Excel workbook (.xlsx/.xls) or CSV. Imported questions are saved with this account/device and added to your practice bank.</p>
 <div class="range-fields"><label>Default subject (if blank in file)<input id="bulkSubject" placeholder="e.g. General Studies"></label><label>Default topic (if blank in file)<input id="bulkTopic" placeholder="e.g. Indian Polity"></label></div>
 <p class="mu">Required columns: subject, topic, question, optionA, optionB, optionC, optionD, answer. Optional: explanation. Answer accepts A–D, 1–4, or the exact option text.</p>
 <div class="row"><button class="btn s g" onclick="bulkDownloadTemplate()">⬇ Download Excel-compatible CSV template</button></div>
 <input id="bulkFile" type="file" accept=".csv,.xlsx,.xls" onchange="bulkReadFile(this)" style="margin-top:12px">
 <div id="bulkPreview" class="mu" aria-live="polite">Choose a file to validate it before importing.</div>
 <div class="row"><button id="bulkImportBtn" class="btn s" disabled onclick="bulkCommitImport()">Import valid questions</button><button class="btn s g" onclick="bulkClear()">Clear</button></div>
 <p class="mu">Important: this is a personal-bank importer, not a secure central admin publishing system. It does not publish questions to every student's account.</p></div>`;
}
function bulkDownloadTemplate(){
 const csv='subject,topic,question,optionA,optionB,optionC,optionD,answer,explanation\nGeneral Studies,Indian Polity,"Who is the constitutional head of India?",President,Prime Minister,Chief Justice,Governor,A,"The President is the constitutional head of the Union."\n';
 dl('catalyst-mcq-template.csv','\uFEFF'+csv,'text/csv;charset=utf-8');
}
function bulkClear(){BULK_ROWS=[];BULK_ERRORS=[];const p=document.getElementById('bulkPreview'),b=document.getElementById('bulkImportBtn'),f=document.getElementById('bulkFile');if(p)p.textContent='Choose a file to validate it before importing.';if(b)b.disabled=true;if(f)f.value=''}
function bulkLoadXlsx(){
 if(window.XLSX)return Promise.resolve();
 if(BULK_XLSX_PROMISE)return BULK_XLSX_PROMISE;
 BULK_XLSX_PROMISE=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';s.onload=()=>window.XLSX?resolve():reject(Error('Excel reader failed to load'));s.onerror=()=>reject(Error('Could not load Excel reader. Use CSV when offline.'));document.head.appendChild(s)});
 return BULK_XLSX_PROMISE;
}
async function bulkReadFile(input){
 const f=input.files&&input.files[0];if(!f)return;
 const preview=document.getElementById('bulkPreview'),btn=document.getElementById('bulkImportBtn');
 if(preview)preview.textContent='Reading and validating file…';if(btn)btn.disabled=true;
 try{
  let matrix;
  if(/\.xlsx?$|\.xls$/i.test(f.name)){await bulkLoadXlsx();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];matrix=XLSX.utils.sheet_to_json(ws,{header:1,defval:'',raw:false})}
  else matrix=bulkCsv(await f.text());
  const parsed=bulkRowsFromMatrix(matrix),checked=bulkValidate(parsed,($('#bulkSubject')||{}).value,($('#bulkTopic')||{}).value);
  BULK_ROWS=checked.valid;BULK_ERRORS=checked.errors;
  if(preview)preview.innerHTML='<b>'+BULK_ROWS.length+' valid question(s)</b> · '+BULK_ERRORS.length+' row issue(s)'+(BULK_ERRORS.length?'<ul>'+BULK_ERRORS.slice(0,12).map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul>':'')+(BULK_ERRORS.length>12?'<p>Only first 12 issues shown.</p>':'')+(BULK_ROWS.length?'<p>Preview: '+esc(BULK_ROWS.slice(0,2).map(x=>x.q).join(' | '))+'</p>':'');
  if(btn)btn.disabled=!BULK_ROWS.length;
 }catch(e){if(preview)preview.textContent='Could not read file: '+e.message;BULK_ROWS=[];if(btn)btn.disabled=true}
}
function bulkCommitImport(){
 if(!BULK_ROWS.length)return toast('No valid questions to import');
 if(!confirm('Import '+BULK_ROWS.length+' questions into your personal question bank?'))return;
 const added=[],newCats=new Map();
 BULK_ROWS.forEach((r,i)=>{
  const gid='custom-'+bulkSlug(r.subject),cid=gid+'-'+bulkSlug(r.topic);
  if(!GR.some(g=>g.id===gid))GR.push({id:gid,name:r.subject,icon:'📚'});
  if(!CATS.some(c=>c.id===cid))CATS.push({id:cid,name:r.topic,g:gid});
  added.push({id:'user-'+Date.now()+'-'+i+'-'+Math.random().toString(36).slice(2,6),c:cid,q:r.q,o:r.o,a:r.a,explanation:r.explanation,custom:true,customSubject:r.subject,customTopic:r.topic,customGroup:gid});
 });
 S.customQuestions=(S.customQuestions||[]).concat(added);
 DB.push(...added);buildDup();save();BULK_ROWS=[];BULK_ERRORS=[];render();toast(added.length+' questions imported ✓');
}
function syncCustomQuestionsToDb(){
 if(!Array.isArray(S.customQuestions)||!Array.isArray(DB)||!Array.isArray(CATS)||!Array.isArray(GR))return;
 let added=0;const ids=new Set(DB.map(q=>q&&q.id).filter(Boolean));
 S.customQuestions.forEach(q=>{
  if(!q||!q.id||ids.has(q.id)||typeof q.q!=='string'||!Array.isArray(q.o)||q.o.length!==4||+q.a<0||+q.a>3)return;
  const gid=q.customGroup||q.c.split('-').slice(0,2).join('-');
  if(!GR.some(g=>g.id===gid))GR.push({id:gid,name:q.customSubject||'My imported questions',icon:'📚'});
  if(!CATS.some(c=>c.id===q.c))CATS.push({id:q.c,name:q.customTopic||'Imported topic',g:gid});
  DB.push(q);ids.add(q.id);added++;
 });
 if(added&&typeof buildDup==='function')buildDup();
}
function loadCustomQuestions(){
 S.customQuestions=Array.isArray(S.customQuestions)?S.customQuestions.filter(q=>q&&typeof q.q==='string'&&Array.isArray(q.o)&&q.o.length===4&&Number.isInteger(+q.a)&&+q.a>=0&&+q.a<4):[];
 syncCustomQuestionsToDb();
}
function bulkEnhanceBadges(){
 if(!Array.isArray(BADGES)||BADGES.some(b=>b[0]==='q500'))return;
 BADGES.push(['q500','📖','Question Explorer','Answer 500 questions',s=>(s.answered||0)>=500]);
 BADGES.push(['tests50','🏅','Test Champion','Complete 50 tests',s=>(s.quizzes||0)>=50]);
 BADGES.push(['revision25','🧠','Revision Master','Clear 25 mistake questions',s=>(s.cleared||0)>=25]);
 BADGES.push(['st14','🔥','Two-Week Streak','Build a 14-day best streak',s=>(s.best||s.streak||0)>=14]);
}
function bulkAnalyticsCard(){
 const logs=S.answerLog||[],today=new Date(),days=[];
 for(let i=6;i>=0;i--){const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()-i),key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),items=logs.filter(x=>{const z=new Date(x.t);return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')+'-'+String(z.getDate()).padStart(2,'0')===key});days.push({label:d.toLocaleDateString('en-IN',{weekday:'short'}),n:items.length,acc:items.length?Math.round(items.filter(x=>x.correct).length/items.length*100):0})}
 const max=Math.max(1,...days.map(x=>x.n)),xp=(S.correct||0)*10+Math.max(0,(S.answered||0)-(S.correct||0))*2+(S.quizzes||0)*20;
 return '<div class="card"><div class="row sp"><b>📈 Weekly learning activity</b><span class="tag">'+(S.streak||0)+' day streak</span></div><div class="week-bars">'+days.map(d=>'<div class="week-col"><span>'+d.n+'</span><div class="week-track"><i class="week-fill" style="height:'+Math.max(d.n?4:0,d.n/max*100)+'%"></i></div><b>'+d.label+'</b></div>').join('')+'</div><div class="dashboard-grid"><div class="metric"><span>Current streak</span><strong>'+(S.streak||0)+'</strong><small>Best: '+(S.best||0)+' days</small></div><div class="metric"><span>Experience points</span><strong>'+xp.toLocaleString('en-IN')+'</strong><small>Earned through learning</small></div><div class="metric"><span>Questions in last 7 days</span><strong>'+days.reduce((n,d)=>n+d.n,0)+'</strong><small>Accuracy: '+(days.reduce((n,d)=>n+d.n,0)?Math.round(days.reduce((n,d)=>n+d.acc*d.n/100,0)/days.reduce((n,d)=>n+d.n,0)*100):0)+'%</small></div></div></div>';
}
function bulkEnhanceViews(){
 if(typeof vHist==='function'&&!vHist._bulkEnhanced){const old=vHist;const enhanced=function(){return old().replace('<h2>Test history</h2>',bulkAnalyticsCard()+'<h2>Test history</h2>')};enhanced._bulkEnhanced=true;vHist=enhanced}
 if(typeof vMe==='function'&&!vMe._bulkEnhanced){const old=vMe;const enhanced=function(){return old().replace('<div class="card"><b>☁️ Account</b>',bulkImportCard()+'<div class="card"><b>☁️ Account</b>')};enhanced._bulkEnhanced=true;vMe=enhanced}
 bulkEnhanceBadges();
}
