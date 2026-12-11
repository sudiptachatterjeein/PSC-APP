/* Catalyst Habit Engine v213 — XP & ranks, streak shield, daily quests + surprise chest,
   consistency heatmap and a "beat your best mock" target. Layers on top of the existing
   engine: wraps record()/finish(), prepends a card to VIEWS.home. Progress lives in S.hab
   (synced with the rest of S) and is mirrored to localStorage as a fallback. */
(function(){
'use strict';
if(typeof VIEWS==='undefined'||typeof record!=='function'||typeof studyDayKey!=='function')return;
const LS='pscHabV1',D=864e5,RANKS=[[1,'Aspirant','🌱'],[4,'Serious Candidate','📘'],[8,'Clerk Material','✍️'],[13,'Inspector','🛡️'],[19,'Officer','⭐'],[26,'Topper','🏆'],[34,'Unbeatable','👑']];
const lvlOf=x=>Math.floor(Math.sqrt(x/40))+1,xpAt=l=>40*(l-1)*(l-1),rankOf=l=>RANKS.filter(r=>l>=r[0]).pop();
const key=t=>studyDayKey(t),rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
let combo=0,sessionXp=0,bestCombo=0;

function H(){
  if(!S.hab||typeof S.hab!=='object'){let o={};try{o=JSON.parse(localStorage[LS])||{}}catch{}S.hab=o}
  const h=S.hab;
  if(typeof h.xp!=='number')h.xp=0;
  if(typeof h.fz!=='number')h.fz=1;
  if(!h.days||typeof h.days!=='object')h.days={};
  if(!Array.isArray(h.q))h.q=[];
  return h;
}
function persist(){const h=H();try{localStorage[LS]=JSON.stringify(h)}catch{}save()}

/* ---------- streak shield & loss-aversion ---------- */
function settle(){
  const h=H(),now=Date.now(),t=key(now);
  if(S.streak>0&&S.lastPractice===key(now-2*D)&&h.fz>0&&h.sv!==t){
    h.fz--;h.sv=t;S.lastPractice=key(now-D);persist();
    toast('🛡️ Streak shield saved your '+S.streak+'-day streak');
  }
}
const atRisk=()=>S.streak>0&&S.lastPractice===key(Date.now()-D);
const msLeft=()=>(Math.floor(Date.now()/D)+1)*D-Date.now();
function clock(){const m=Math.max(0,Math.floor(msLeft()/6e4));return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'}

/* ---------- daily quests ---------- */
function openMistakes(){return Object.values(S.wrong||{}).filter(w=>w&&w.n).length}
function ensureQuests(){
  const h=H(),t=key(Date.now());
  if(h.qd===t&&h.q.length)return;
  const band=Math.min(2,Math.floor(lvlOf(h.xp)/8)),odd=Math.floor(Date.now()/D)%2;
  const pick=(a)=>a[band];
  h.q=[
    {k:'ans',t:'Answer {n} questions',n:pick([15,25,40]),v:0},
    odd?{k:'ok',t:'Get {n} answers right',n:pick([8,15,25]),v:0}:{k:'combo',t:'Hit a {n}-answer combo',n:pick([5,8,12]),v:0},
    openMistakes()>=3?{k:'fix',t:'Fix {n} old mistakes',n:pick([3,5,8]),v:0}:{k:'ok2',t:'Get {n} right in a row, twice',n:2,v:0,hide:1}
  ].filter(q=>!q.hide);
  h.qd=t;h.claimed=0;h.chest=null;persist();
}
function bump(k,by,abs){
  const h=H();let done=0;
  h.q.forEach(q=>{if(q.k!==k||q.v>=q.n)return;q.v=Math.min(q.n,abs?Math.max(q.v,by):q.v+by);if(q.v>=q.n){done=1;toast('✅ Quest complete: '+q.t.replace('{n}',q.n))}});
  return done;
}
function openChest(){
  const h=H();
  if(h.claimed||!h.q.length||h.q.some(q=>q.v<q.n))return;
  let xp=rnd(40,100),coins=0,fz=0,gold=Math.random()<.18;
  if(gold){xp*=2;coins=100}
  if(Math.random()<.1&&h.fz<3){h.fz++;fz=1}
  h.xp+=xp;h.claimed=1;h.chest={xp,coins,fz,gold};
  if(coins){S.coins+=coins;S.coinLog=(S.coinLog||[]).concat({t:Date.now(),delta:coins,kind:'earn'}).slice(-2000)}
  persist();pop((gold?'✨ GOLDEN CHEST ':'🎁 ')+'+'+xp+' XP'+(coins?' · +'+coins+' coins':'')+(fz?' · +1 🛡️':''),1);
  levelCheck();
  if(view==='home')render();
}

/* ---------- XP, levels, feedback ---------- */
function pop(txt,big){
  const e=document.createElement('div');e.className='hab-pop'+(big?' big':'');e.textContent=txt;document.body.append(e);setTimeout(()=>e.remove(),big?2200:1000);
}
function levelCheck(){
  const h=H(),l=lvlOf(h.xp);
  if(!h.lvl)h.lvl=l;
  if(l>h.lvl){h.lvl=l;const r=rankOf(l);pop('⬆️ LEVEL '+l+' · '+r[2]+' '+r[1],1);try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch{}}
}
function award(ok,mode){
  const h=H(),t=key(Date.now());
  let xp=ok?10:2;
  if(ok){combo++;bestCombo=Math.max(bestCombo,combo);if(combo>=5)xp+=Math.min(10,combo-3)}else combo=0;
  if(ok&&mode==='mist')xp+=15;
  h.xp+=xp;sessionXp+=xp;
  h.days[t]=(h.days[t]||0)+1;
  const ks=Object.keys(h.days).sort();if(ks.length>130)ks.slice(0,ks.length-130).forEach(k=>delete h.days[k]);
  ensureQuests();
  bump('ans',1);if(ok){bump('ok',1);if(mode==='mist')bump('fix',1);bump('combo',combo,1)}
  if(S.streak>0&&S.streak%7===0&&h.sm!==S.streak){h.sm=S.streak;if(h.fz<3){h.fz++;pop('🛡️ '+S.streak+'-day streak · shield earned',1)}}
  pop(ok?(combo>=3?'🔥 x'+combo+'  +'+xp+' XP':'+'+xp+' XP'):'+'+xp+' XP · learn it',0);
  persist();levelCheck();
}
const _record=window.record;
window.record=function(id,ok,mode,rewardId){
  const r=_record.apply(this,arguments);
  if(r!==false){try{award(!!ok,mode)}catch(e){console.warn('habit',e)}}
  return r;
};
if(typeof finish==='function'){
  const _finish=window.finish;
  window.finish=function(){
    const r=_finish.apply(this,arguments);
    if(sessionXp>0){toast('⚡ +'+sessionXp+' XP this session'+(bestCombo>=5?' · best combo x'+bestCombo:''));sessionXp=0;bestCombo=0}
    return r;
  };
}

/* ---------- mock "ghost" target ---------- */
function mockScores(){
  return (S.history||[]).filter(a=>a&&a.mode==='exam'&&Array.isArray(a.ids)&&Array.isArray(a.ch)).slice(-30).map(a=>{
    let c=0,w=0;a.ids.forEach((id,k)=>{const x=a.ch[k];if(x>=0&&DB[id]){x===DB[id].a?c++:w++}});
    return {s:c-(+a.neg||0)*w,n:a.ids.length};
  });
}

/* ---------- Home card ---------- */
function heat(){
  const h=H(),now=Date.now(),dow=new Date(now).getUTCDay(),W=16,start=now-((W-1)*7+dow)*D;let cells='',tw=0,lw=0;
  for(let i=0;i<W*7;i++){
    const t=start+i*D;if(t>now){cells+='<i class="hz"></i>';continue}
    const c=h.days[key(t)]||0,l=!c?0:c<10?1:c<25?2:c<50?3:4;
    if(now-t<7*D)tw+=c;else if(now-t<14*D)lw+=c;
    cells+='<i class="h'+l+'" title="'+key(t)+' · '+c+' answers"></i>';
  }
  const trend=lw?(tw>=lw?'▲ ':'▼ ')+Math.abs(Math.round((tw-lw)/lw*100))+'% vs last week':'';
  return '<div class="hab-heat">'+cells+'</div><div class="hab-cap"><span>'+tw+' answers this week</span><span>'+trend+'</span></div>';
}
function card(){
  settle();ensureQuests();
  const h=H(),l=lvlOf(h.xp),r=rankOf(l),a=xpAt(l),b=xpAt(l+1),p=Math.round((h.xp-a)/(b-a)*100),nr=RANKS.find(x=>x[0]>l);
  const today=(h.days[key(Date.now())]||0),risk=atRisk()&&!today;
  let o='<section class="hab"><div class="hab-top"><span class="hab-badge">'+r[2]+'</span><div class="hab-rank"><b>'+r[1]+' · Lv '+l+'</b><small>'+h.xp.toLocaleString('en-IN')+' XP'+(nr?' · Lv '+nr[0]+' = '+nr[1]:' · max rank')+'</small></div><div class="hab-fire"><b>🔥 '+(S.streak||0)+'</b><small>🛡️ ×'+h.fz+'</small></div></div>';
  o+='<div class="hab-bar"><i style="width:'+p+'%"></i></div><div class="hab-cap"><span>'+(b-h.xp)+' XP to Lv '+(l+1)+'</span><span>best streak '+(S.best||0)+'</span></div>';
  if(risk)o+='<div class="hab-warn">🔥 Your <b>'+S.streak+'-day streak</b> ends in <b id="hab-left">'+clock()+'</b>. Answer just 5 questions to save it.<button class="btn" data-a="focus">Save my streak</button></div>';
  o+='<div class="hab-h">Today’s quests</div>';
  h.q.forEach(q=>{const pc=Math.round(q.v/q.n*100);o+='<div class="hab-q'+(q.v>=q.n?' ok':'')+'"><span>'+(q.v>=q.n?'✅':'🎯')+' '+q.t.replace('{n}',q.n)+'</span><em>'+q.v+'/'+q.n+'</em><div class="hab-bar s"><i style="width:'+pc+'%"></i></div></div>'});
  const all=h.q.every(q=>q.v>=q.n);
  o+=h.claimed?'<div class="hab-chest done">🎁 Chest opened: +'+h.chest.xp+' XP'+(h.chest.coins?' · +'+h.chest.coins+' coins':'')+(h.chest.fz?' · +1 🛡️':'')+'. New quests tomorrow.</div>'
    :'<button class="hab-chest'+(all?' ready':'')+'" data-hab="chest" '+(all?'':'disabled')+'>'+(all?'🎁 Open your surprise chest':'🔒 Finish all quests to unlock a surprise chest')+'</button>';
  const m=mockScores();
  if(m.length){
    const last=m[m.length-1],best=Math.max(...m.map(x=>x.s)),f=x=>(Math.round(x*100)/100);
    o+='<div class="hab-ghost"><div><b>Beat your ghost</b><small>Last mock '+f(last.s)+'/'+last.n+' · best '+f(best)+'</small></div><button class="btn o" data-a="mock100">'+(last.s>=best?'Break the record':'Score above '+f(best))+'</button></div>';
  }else o+='<div class="hab-ghost"><div><b>Set your benchmark</b><small>Take one full mock — then every next one has a score to beat.</small></div><button class="btn o" data-a="mock100">Start mock</button></div>';
  const due=Object.values(S.wrong||{}).filter(w=>w&&w.n&&(w.dueAt||0)<=Date.now()).length;
  if(due)o+='<button class="hab-due" data-a="mist" data-due="1">🧠 '+due+' mistakes are due — fix them while they’re fresh <span>›</span></button>';
  return o+'<div class="hab-h">Consistency · 16 weeks</div>'+heat()+'</section>';
}
const base=VIEWS.home;
VIEWS.home=function(){let c='';try{c=card()}catch(e){console.warn('habit card',e)}return c+base.apply(this,arguments)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-hab]');if(b&&b.dataset.hab==='chest')openChest()});
setInterval(()=>{const e=document.getElementById('hab-left');if(e)e.textContent=clock()},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){settle();if(view==='home')render()}});
try{settle();levelCheck();if(view==='home')render()}catch(e){console.warn('habit init',e)}
})();
