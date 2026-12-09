/* Catalyst daily study planner.
   Loaded before the main app script; functions resolve app globals when invoked. */
function planTasks(){
  S.studyPlan=S.studyPlan||{dailyMinutes:120,tasks:[]};
  if(!Array.isArray(S.studyPlan.tasks))S.studyPlan.tasks=[];
  return S.studyPlan.tasks;
}
function addPlanTask(){
  const title=($('#ptitle')||{}).value.trim();
  const time=($('#ptime')||{}).value||'19:00';
  const minutes=Math.max(5,Math.min(240,+($('#pmins')||{}).value||25));
  const subject=($('#psubject')||{}).value.trim()||'General';
  if(!title)return toast('Enter a study task first');
  planTasks().push({id:'p'+Date.now()+Math.random().toString(36).slice(2,7),date:dayKey(Date.now()),title,subject,time,minutes,done:false,createdAt:Date.now()});
  save();render();toast('Study session added');
}
function togglePlanTask(id){
  const task=planTasks().find(x=>x.id===id);if(!task)return;
  task.done=!task.done;task.completedAt=task.done?Date.now():0;save();render();
}
function deletePlanTask(id){S.studyPlan.tasks=planTasks().filter(x=>x.id!==id);save();render()}
function setPlanGoal(value){S.studyPlan.dailyMinutes=Math.max(15,Math.min(600,+value||120));save();render();toast('Daily study target saved')}
function vPlan(){
  const today=dayKey(Date.now()),tasks=planTasks().filter(x=>x.date===today).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
  const done=tasks.filter(x=>x.done).reduce((n,x)=>n+(+x.minutes||0),0);
  const planned=tasks.reduce((n,x)=>n+(+x.minutes||0),0);
  const goal=+(S.studyPlan.dailyMinutes)||120;
  const due=typeof dueMistIds==='function'?dueMistIds().length:0;
  const weak=typeof weakAreas==='function'?weakAreas():[];
  let html='<div class="hero compact"><div class="hrow"><h1>Daily Study Planner</h1><span class="tag">'+new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})+'</span></div><p class="mu hsub">Plan focused sessions, track completion and revise topics that need attention.</p></div>';
  html+='<div class="card"><div class="row sp"><div><b>Today\'s study target</b><p class="mu">'+done+' of '+goal+' minutes completed</p></div><strong>'+Math.min(100,Math.round(done/goal*100))+'%</strong></div><div class="mission-track"><i style="width:'+Math.min(100,done/goal*100)+'%"></i></div><p class="mu">Planned: '+planned+' min · Completed: '+done+' min</p><label class="mu" for="plangoal">Daily target (minutes)</label><div class="row"><input id="plangoal" type="number" min="15" max="600" step="15" value="'+goal+'" style="max-width:130px;padding:10px;border:1px solid var(--bd);border-radius:10px;background:var(--bg);color:var(--tx)"><button class="btn s g" onclick="setPlanGoal(document.getElementById(\'plangoal\').value)">Save target</button></div></div>';
  html+='<div class="card"><b>＋ Add a study session</b><div class="range-fields"><label>Task<input id="ptitle" placeholder="e.g. Revise Indian Polity"></label><label>Subject / topic<input id="psubject" placeholder="e.g. General Knowledge"></label><label>Start time<input id="ptime" type="time" value="19:00"></label><label>Duration (minutes)<input id="pmins" type="number" min="5" max="240" value="25"></label></div><button class="btn" style="margin-top:12px" onclick="addPlanTask()">Add to today\'s plan</button></div>';
  html+='<div class="card"><div class="row sp"><b>Today\'s timetable</b><span class="tag">'+tasks.length+' sessions</span></div>';
  if(tasks.length){
    html+=tasks.map(function(t){
      return '<div class="row sp" style="padding:12px 0;border-bottom:1px solid var(--bd);gap:10px"><div style="min-width:0;flex:1"><div class="row" style="justify-content:flex-start"><b>'+esc(t.time||'')+'</b><span class="tag">'+(+t.minutes||0)+' min</span></div><b style="'+(t.done?'text-decoration:line-through;opacity:.65':'')+'">'+esc(t.title)+'</b><p class="mu">'+esc(t.subject||'General')+'</p></div><button class="btn s '+(t.done?'k':'')+'" onclick="togglePlanTask(\''+t.id+'\')">'+(t.done?'✓ Done':'Complete')+'</button><button class="ibtn s" onclick="deletePlanTask(\''+t.id+'\')">×</button></div>';
    }).join('');
  } else html+='<p class="mu">No sessions planned yet. Add your first study block above.</p>';
  html+='</div>';
  html+=accountabilityCard();
  html+='<div class="card"><b>Smart revision recommendations</b><p class="mu">Based on your saved mistakes and recent performance.</p><div class="row sp"><span>Due mistake questions</span><span class="tag">'+due+' due</span></div><button class="btn s" '+(due?'':'disabled')+' onclick="startDueReview()">Revise due questions →</button>';
  if(weak.length){
    html+=weak.map(function(item){const c=item[0],b=item[1];return '<div class="row sp" style="margin-top:12px"><span>'+esc(cname(c))+' · '+Math.round(b.r/b.t*100)+'% accuracy</span><button class="btn s g" onclick="cfg.g=\''+gOf(c)+'\';cfg.t=\''+c+'\';cfg.mist=false;cfg.n=25;start()">Practise</button></div>'}).join('');
  } else html+='<p class="mu" style="margin-top:10px">Complete more questions to receive weak-topic recommendations.</p>';
  html+='</div><div class="card"><b>Planner tips</b><p class="mu">Try focused 25–40 minute sessions, schedule short breaks and review mistakes before moving to a new topic. Your plan is stored with your local progress and included in normal account sync/backup.</p></div>';
  return html;
}


/* Study accountability: subject coverage, math evidence and daily reminders. */
const ACCOUNTABILITY_REMINDER_DEFAULT='21:00';
function accountabilityState(){
  S.studyPlan=S.studyPlan||{dailyMinutes:120,tasks:[]};
  S.studyPlan.accountability=S.studyPlan.accountability||{reminderTime:ACCOUNTABILITY_REMINDER_DEFAULT,enabled:true,mathLogs:[],lastNoticeDay:''};
  const a=S.studyPlan.accountability;
  if(!Array.isArray(a.mathLogs))a.mathLogs=[];
  if(!a.reminderTime)a.reminderTime=ACCOUNTABILITY_REMINDER_DEFAULT;
  return a;
}
function accountabilitySubjects(){
  const groups=Array.isArray(GR)?GR.filter(g=>!g.special):[];
  return groups.map(g=>({id:String(g.id),name:String(g.name||g.id)}));
}
function missingPlanSubjects(){
  const tasks=planTasks(),subjects=accountabilitySubjects();
  return subjects.filter(g=>!tasks.some(t=>String(t.subject||'').trim().toLowerCase()===g.name.trim().toLowerCase()||String(t.subject||'').trim().toLowerCase()===g.id.toLowerCase()));
}
function todayMathLog(){
  const k=dayKey(Date.now());
  return accountabilityState().mathLogs.filter(x=>x.date===k);
}
function mathPracticeComplete(){
  return todayMathLog().some(x=>x.chapter&&Number(x.questions)>=200&&Number(x.photoCount)>0);
}
function openMathPhotoDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('catalyst-math-evidence',1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('photos'))req.result.createObjectStore('photos',{keyPath:'id'})};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
async function saveMathEvidence(){
  const chapter=($('#mathchapter')||{}).value.trim();
  const questions=Math.floor(+($('#mathquestions')||{}).value||0);
  const files=[...((($('#mathphotos')||{}).files)||[])];
  if(!chapter)return toast('Enter the maths chapter name');
  if(questions<200)return toast('At least 200 questions are required');
  if(!files.length)return toast('Upload at least one practice photo');
  if(files.some(f=>!f.type.startsWith('image/')))return toast('Only image files are accepted');
  try{
    const db=await openMathPhotoDB(),id='math-'+Date.now(),photoIds=[];
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('photos','readwrite'),store=tx.objectStore('photos');
      files.slice(0,8).forEach((file,i)=>{const pid=id+'-'+i;photoIds.push({id:pid,name:file.name});store.put({id:pid,blob:file,name:file.name,type:file.type})});
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
    });
    db.close();
    const a=accountabilityState();a.mathLogs.push({id,date:dayKey(Date.now()),chapter,questions,photoCount:photoIds.length,photos:photoIds,createdAt:Date.now()});
    save();render();toast('Math practice evidence saved');
  }catch(e){console.error(e);toast('Could not save photos on this device')}
}
function setAccountabilityReminder(value){
  if(!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value))return toast('Choose a valid reminder time');
  accountabilityState().reminderTime=value;accountabilityState().enabled=true;save();render();toast('Daily reminder time saved');
}
async function enableStudyNotifications(){
  if(!('Notification' in window))return toast('Browser notifications are not supported');
  const p=await Notification.requestPermission();
  if(p==='granted')toast('Study notifications enabled');
  else toast('Notifications are blocked in browser settings');
  render();
}
function accountabilityIssues(){
  const missing=missingPlanSubjects(),mathDone=mathPracticeComplete();
  return {missing,mathDone};
}
function checkStudyReminder(){
  const a=accountabilityState();if(!a.enabled)return;
  const now=new Date(),today=dayKey(now.getTime()),time=now.toTimeString().slice(0,5);
  if(time<a.reminderTime||a.lastNoticeDay===today)return;
  const {missing,mathDone}=accountabilityIssues();
  const parts=[];
  if(missing.length)parts.push(missing.length+' subject(s) missing from your plan');
  if(!mathDone)parts.push('Math practice evidence incomplete (chapter + photo + 200 questions)');
  if(!parts.length){a.lastNoticeDay=today;save();return}
  a.lastNoticeDay=today;save();
  const message=parts.join('. ');
  if('Notification' in window&&Notification.permission==='granted'){
    try{new Notification('Catalyst study reminder',{body:message,tag:'catalyst-study-'+today})}catch(e){}
  }
  const host=$('#app');
  if(host&&!document.hidden)toast('📌 Study reminder: '+message);
}
function accountabilityCard(){
  const {missing,mathDone}=accountabilityIssues(),a=accountabilityState(),logs=todayMathLog();
  const missingText=missing.length?missing.map(x=>esc(x.name)).join(', '):'All subjects have a plan entry';
  const mathText=mathDone?'✓ Today\\'s maths evidence complete':'Pending: chapter name, at least 200 questions and one or more photos';
  const permission=('Notification' in window)?Notification.permission:'unsupported';
  return '<div class="card"><div class="row sp"><b>🔔 Study accountability</b><span class="tag">'+(missing.length?'Needs attention':'On track')+'</span></div><p class="mu"><b>Subjects without a plan:</b> '+missingText+'</p><p class="mu"><b>Math practice:</b> '+mathText+'</p><label class="mu" for="accountabilitytime">Daily reminder time</label><div class="row"><input id="accountabilitytime" type="time" value="'+esc(a.reminderTime)+'" style="max-width:140px;padding:10px;border:1px solid var(--bd);border-radius:10px;background:var(--bg);color:var(--tx)"><button class="btn s g" onclick="setAccountabilityReminder(document.getElementById(\\'accountabilitytime\\').value)">Save</button></div><button class="btn s" style="margin-top:10px" onclick="enableStudyNotifications()">Enable browser notifications ('+esc(permission)+')</button><p class="mu">Reminders are checked while the app is open. Browser notifications cannot be guaranteed after the app/browser is fully closed without a push-notification server.</p></div>'+
  '<div class="card"><b>📸 Record maths practice</b><p class="mu">Each record must include the chapter, at least 200 questions and photo proof.</p><div class="range-fields"><label>Chapter<input id="mathchapter" placeholder="e.g. Percentage"></label><label>Questions solved<input id="mathquestions" type="number" min="200" step="1" placeholder="200"></label><label>Practice photos<input id="mathphotos" type="file" accept="image/*" multiple></label></div><button class="btn" style="margin-top:12px" onclick="saveMathEvidence()">Save maths practice record</button></div>'+
  '<div class="card"><b>Today\\'s maths records</b>'+(logs.length?logs.map(x=>'<div style="padding:10px 0;border-bottom:1px solid var(--bd)"><b>'+esc(x.chapter)+'</b><p class="mu">'+x.questions+' questions · '+x.photoCount+' photo(s) · '+esc(x.date)+'</p></div>').join(''):'<p class="mu">No maths practice records today.</p>')+'</div>';
}
