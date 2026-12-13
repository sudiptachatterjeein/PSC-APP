/* Catalyst Focus Arena v214 — exam countdown + daily target, Focus Lock sessions, badges.
   Loads after habit-engine.js and stores everything in S.hab (fm=focus minutes/day, ex=exam date, fb=badges). */
(function(){
'use strict';
if(typeof VIEWS==='undefined'||typeof studyDayKey!=='function')return;
const D=864e5,key=t=>studyDayKey(t),H=()=>{if(!S.hab||typeof S.hab!=='object')S.hab={xp:0,fz:1,days:{},q:[]};const h=S.hab;if(!h.fm)h.fm={};if(!h.fb)h.fb={};return h};
const keep=()=>{try{localStorage.pscHabV1=JSON.stringify(H())}catch{}save()};
let F=null,wl=null;
const today=()=>H().fm[key(Date.now())]||0;
const totFocus=()=>Object.values(H().fm).reduce((a,b)=>a+b,0);
const BADGES=[
 ['🚀','First 100',()=>S.answered>=100],['🎯','500 correct',()=>S.correct>=500],['📚','2,000 answered',()=>S.answered>=2000],
 ['🔥','7-day streak',()=>S.best>=7],['💎','30-day streak',()=>S.best>=30],['🧘','5h focus',()=>totFocus()>=300],
 ['🛠️','25 mistakes fixed',()=>S.cleared>=25],['👑','Level 20',()=>Math.floor(Math.sqrt(H().xp/40))+1>=20]];
function badgeCheck(){const h=H();BADGES.forEach(b=>{if(!h.fb[b[1]]&&b[2]()){h.fb[b[1]]=Date.now();toast('🏅 Badge unlocked: '+b[1])}})}
function exam(){
  const h=H();if(!h.ex)return '<button class="fa-set" data-fa="exam">📅 Set your exam date — get a daily target</button>';
  const left=Math.ceil((new Date(h.ex+'T00:00:00')-Date.now())/D);
  if(left<0)return '<button class="fa-set" data-fa="exam">📅 Exam date passed — set the next one</button>';
  const unseen=Math.max(0,(window.DB?DB.length:0)-(S.seen||[]).length),need=left>0?Math.ceil(unseen/left):unseen;
  const ph=left>30?['Build','new topics + mistakes']:left>10?['Strengthen','weak topics + sectional tests']:['Revise','full mocks + mistakes only'];
  return '<div class="fa-ex"><div><b>'+left+'</b><small>days to exam</small></div><div class="fa-ph"><b>Phase: '+ph[0]+'</b><small>'+ph[1]+'</small><small>Pace: <b>'+need+'</b> new Qs/day · today '+(typeof todayN==='function'?todayN():0)+'</small></div><button class="fa-x" data-fa="exam" aria-label="Change exam date">✎</button></div>';
}
function card(){
  badgeCheck();const h=H(),y=h.days?(h.days[key(Date.now()-D)]||0):0,t=h.days?(h.days[key(Date.now())]||0):0;
  let o='<section class="hab fa">'+exam();
  o+='<div class="fa-focus"><div><b>🎯 Focus Lock</b><small>'+today()+' min today · '+Math.round(totFocus()/60*10)/10+' h total. Leave the app and the session breaks.</small></div><button class="btn" data-fa="focus">Start</button></div>';
  o+='<div class="fa-vs"><span>Today <b>'+t+'</b></span><i style="--w:'+Math.min(100,y?Math.round(t/y*100):t?100:0)+'%"></i><span>Yesterday <b>'+y+'</b></span></div>';
  o+='<div class="hab-h">Badges · '+Object.keys(h.fb).length+'/'+BADGES.length+'</div><div class="fa-bd">'+BADGES.map(b=>'<span class="'+(h.fb[b[1]]?'on':'')+'" title="'+b[1]+'"><em>'+b[0]+'</em><small>'+b[1]+'</small></span>').join('')+'</div></section>';
  return o;
}
/* ---------- Focus Lock ---------- */
function open(min){
  if(F)return;const ov=document.createElement('div');ov.id='fa-ov';
  F={min,end:Date.now()+min*6e4,breaks:0,away:0,ov};
  ov.innerHTML='<div class="fa-ring" id="fa-ring"><b id="fa-t"></b></div><p id="fa-m">Phone down. Only this app. Every second counts toward your rank.</p><button class="btn o" id="fa-q">Give up</button>';
  document.body.append(ov);document.body.classList.add('fa-on');
  try{if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{})}catch{}
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>wl=l).catch(()=>{})}catch{}
  ov.querySelector('#fa-q').onclick=()=>stop(false);F.tk=setInterval(tick,500);tick();
}
function tick(){
  if(!F)return;const r=F.end-Date.now();if(r<=0)return stop(true);
  const s=Math.ceil(r/1e3),e=document.getElementById('fa-t'),g=document.getElementById('fa-ring');
  if(e)e.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  if(g)g.style.setProperty('--p',(1-r/(F.min*6e4))*360+'deg');
}
function stop(done){
  if(!F)return;clearInterval(F.tk);F.ov.remove();document.body.classList.remove('fa-on');try{wl&&wl.release()}catch{}
  try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}catch{}
  const h=H(),f=F;F=null;
  if(done){const clean=!f.breaks,xp=Math.round(f.min*2*(clean?1.5:1));h.xp+=xp;h.fm[key(Date.now())]=today()+f.min;
    toast((clean?'🧘 Clean focus! ':'✅ Session done. ')+'+'+xp+' XP · '+f.min+' min');keep()}
  else toast('Session ended early — no XP. Try a shorter one.');
  if(view==='home')render();
}
document.addEventListener('visibilitychange',()=>{
  if(!F)return;
  if(document.visibilityState==='hidden')F.away=Date.now();
  else if(F.away){const s=Math.round((Date.now()-F.away)/1e3);F.away=0;if(s>=10){F.breaks++;toast('⚠️ You left for '+s+'s — clean bonus lost. Stay with it.')}}
});
function pickMin(){
  const o=document.createElement('div');o.className='fa-sheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Choose focus duration');
  o.innerHTML='<div><b>Choose a focus block</b><div class="fa-ch">'+[15,25,45,60].map(m=>'<button type="button" class="btn o" data-m="'+m+'">'+m+' min</button>').join('')+'</div><small>Finish without leaving the app for a 1.5× XP bonus.</small><button type="button" class="btn o" data-m="0">Cancel</button></div>';
  o.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b){if(e.target===o)o.remove();return}const m=Number(b.dataset.m);o.remove();if(m>0)open(m)});
  document.addEventListener('keydown',function esc(e){if(e.key==='Escape'&&o.isConnected){o.remove();document.removeEventListener('keydown',esc)}});
  document.body.append(o);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-fa]');if(!b)return;
  if(b.dataset.fa==='focus')pickMin();
  if(b.dataset.fa==='exam'){const v=prompt('Exam date (YYYY-MM-DD):',H().ex||'');if(v&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(new Date(v))){H().ex=v;keep();render()}else if(v)toast('Use the format YYYY-MM-DD')}
});
const base=VIEWS.home;
VIEWS.home=function(){let c='';try{c=card()}catch(e){console.warn('focus arena',e)}const h=base.apply(this,arguments),i=h.indexOf('</section>');return h.indexOf('class="hab"')>=0&&i>=0?h.slice(0,i+10)+c+h.slice(i+10):c+h};
try{if(view==='home')render()}catch{}
})();
