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
      return '<div class="row sp" style="padding:12px 0;border-bottom:1px solid var(--bd);gap:10px"><div style="min-width:0;flex:1"><div class="row" style="justify-content:flex-start"><b>'+esc(t.time||'')+'</b><span class="tag">'+(+t.minutes||0)+' min</span></div><b style="'+(t.done?'text-decoration:line-through;opacity:.65':'')+'">'+esc(t.title)+'</b><p class="mu">'+esc(t.subject||'General')+'</p></div><button class="btn s '+(t.done?'g':'')+'" onclick="togglePlanTask(\''+t.id+'\')">'+(t.done?'✓ Done':'Complete')+'</button><button class="ibtn s" onclick="deletePlanTask(\''+t.id+'\')">×</button></div>';
    }).join('');
  } else html+='<p class="mu">No sessions planned yet. Add your first study block above.</p>';
  html+='</div>';
  html+='<div class="card"><b>Smart revision recommendations</b><p class="mu">Based on your saved mistakes and recent performance.</p><div class="row sp"><span>Due mistake questions</span><span class="tag">'+due+' due</span></div><button class="btn s" '+(due?'':'disabled')+' onclick="startDueReview()">Revise due questions →</button>';
  if(weak.length){
    html+=weak.map(function(item){const c=item[0],b=item[1];return '<div class="row sp" style="margin-top:12px"><span>'+esc(cname(c))+' · '+Math.round(b.r/b.t*100)+'% accuracy</span><button class="btn s g" onclick="cfg.g=\''+gOf(c)+'\';cfg.t=\''+c+'\';cfg.mist=false;cfg.n=25;start()">Practise</button></div>'}).join('');
  } else html+='<p class="mu" style="margin-top:10px">Complete more questions to receive weak-topic recommendations.</p>';
  html+='</div><div class="card"><b>Planner tips</b><p class="mu">Try focused 25–40 minute sessions, schedule short breaks and review mistakes before moving to a new topic. Your plan is stored with your local progress and included in normal account sync/backup.</p></div>';
  return html;
}
