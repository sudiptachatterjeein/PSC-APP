/* Catalyst app-experience and smart-coach layer.
   Preserves question IDs, local progress, existing practice engine and admin permissions. */
(function(){
'use strict';
const style=document.createElement('style');
style.textContent=`
html,body{min-height:100%;overscroll-behavior-y:contain;overscroll-behavior-x:none}
body{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
#app{padding-bottom:calc(108px + env(safe-area-inset-bottom))}
button,.btn,.chip,.topic-card,.opt{touch-action:manipulation}
@media(display-mode:standalone){html,body{height:100%;min-height:100dvh}body{overscroll-behavior:contain}#app{min-height:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))}}
#app .coach-card{border:1px solid #3a4670;background:linear-gradient(145deg,#182445,#111a32);border-radius:22px;padding:17px;margin:14px 0;color:var(--tx);box-shadow:0 14px 32px -22px rgba(0,0,0,.8)}
.coach-kicker{font-size:11px;letter-spacing:.12em;font-weight:800;color:#b9a5ff}
.coach-card h2{margin:5px 0 4px;font-size:18px}
.coach-card p{color:#aeb9dc;font-size:13px;margin:4px 0 12px}
.coach-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.coach-actions .btn{flex:0 1 auto;min-width:0;padding:10px 12px;font-size:13px;line-height:1.25;border-radius:12px;white-space:normal}
.coach-goals{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.coach-goals button{border:1px solid #354166;background:#141e39;color:#e7eaff;border-radius:11px;padding:8px 5px;font:inherit;font-size:12px;font-weight:750;min-height:40px}
.coach-goals button.active{background:#8b5cf6;border-color:#a78bfa;color:white}
.coach-stats{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.coach-stat{background:#202b4b;border-radius:12px;padding:8px 10px;font-size:12px;color:#dbe2ff}
.coach-stat b{color:#fff}
@media(prefers-reduced-motion:no-preference){#app .coach-card{animation:coachIn .28s ease-out both}@keyframes coachIn{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}}
`;
document.head.appendChild(style);
let lastView=v;
try{history.replaceState({catalyst:true,view:v},'',location.pathname+location.search+location.hash)}catch(e){}
const originalRender=render;
render=function(){
 const before=lastView;
 originalRender.apply(this,arguments);
 if(!window.__catalystPop&&v!==before){
  try{history.pushState({catalyst:true,view:v},'',location.pathname+location.search+location.hash)}catch(e){}
 }
 lastView=v;
 if(v==='home')requestAnimationFrame(drawCoach);
};
function drawCoach(){
 if(v!=='home'||!S||!DB.length)return;
 const root=document.getElementById('app');if(!root||root.querySelector('.coach-card'))return;
 const due=typeof dueMistIds==='function'?dueMistIds().length:0;
 const weak=typeof weakAreas==='function'?weakAreas():[];
 const ds=typeof todayStats==='function'?todayStats():{week:[],attempted:0,accuracy:0};
 const total=(ds.week||[]).reduce((n,x)=>n+x.n,0);
 const right=(ds.week||[]).reduce((n,x)=>n+x.correct,0);
 const weekAcc=total?Math.round(right/total*100):0;
 const goal=[50,100,200].includes(+S.dailyGoal)?+S.dailyGoal:50;
 const rec=typeof aiPracticeRecommendation==='function'?aiPracticeRecommendation():null,recent=typeof coachRecentTopics==='function'?coachRecentTopics():new Set();
 const first=weak.find(w=>(!rec||w[0]!==rec.topic.id)&&!recent.has(w[0]));
 let heading='Build your consistency',detail='No urgent revision detected. Continue with a fresh mixed practice set to strengthen recall.',action='catalystStartFresh()',label='Start smart practice';
 if(due){heading='Revision is due';detail=due+' previously missed question'+(due===1?' is':'s are')+' ready for spaced revision. Review these before starting new material.';action='startDueReview()';label='Review '+(typeof revCount==='function'?revCount(due):due)+' due questions'}
 else if(first){heading='Focus on a weaker topic';detail=cname(first[0])+' is currently at '+Math.round(first[1].r/first[1].t*100)+'% accuracy across '+first[1].t+' attempts. A short focused set can help.';action='catalystStartWeak(\''+String(first[0]).replace(/[^a-zA-Z0-9_-]/g,'')+'\')';label='Practise weak topic'}
 const card=document.createElement('section');card.className='coach-card';
 card.innerHTML='<div class="coach-kicker">CATALYST SMART COACH</div><h2>'+esc(heading)+'</h2><p>'+esc(detail)+'</p>'+
 '<div class="coach-stats"><span class="coach-stat">🔥 <b>'+(S.streak||0)+'</b> day streak</span><span class="coach-stat">📅 <b>'+weekAcc+'%</b> weekly accuracy</span><span class="coach-stat">🔁 <b>'+due+'</b> reviews due</span></div>'+
 '<div class="coach-actions"><button class="btn" onclick="'+action+'">'+label+'</button><button class="btn g" onclick="catalystStartMock()">Start 100-question mock</button></div>'+
 '<div style="margin-top:13px;font-size:12px;color:#aeb9dc;font-weight:700">DAILY QUESTION TARGET</div>'+
 '<div class="coach-goals">'+[50,100,200].map(n=>'<button class="'+(goal===n?'active':'')+'" onclick="setDailyGoal('+n+')">'+n+' questions</button>').join('')+'</div>';
 const aiCoach=[...root.querySelectorAll('section.card')].find(el=>el.textContent.includes('CATALYST AI PRACTICE COACH'));const hero=root.querySelector('.hero');if(aiCoach)aiCoach.insertAdjacentElement('afterend',card);else if(hero)hero.insertAdjacentElement('afterend',card);else root.prepend(card);
}
window.catalystStartWeak=function(category){
 if(!category)return;
 cfg.g=gOf(category)||'all';cfg.t=category;cfg.ty='';cfg.mist=false;cfg.sav=false;cfg.dueOnly=false;cfg.rangeMode=false;cfg.n=25;cfg.mode='practice';start();
};
window.catalystStartFresh=function(){
 cfg.g='all';cfg.t='all';cfg.ty='';cfg.mist=false;cfg.sav=false;cfg.dueOnly=false;cfg.rangeMode=false;cfg.n=25;cfg.mode='practice';start();
};
const originalLaunch=launch;
launch=function(ids,cat,opts){
 opts=opts||{};
 if(opts.mode==='exam'||cfg.mode==='exam')opts=Object.assign({},opts,{dur:opts.dur||3600});
 return originalLaunch.call(this,ids,cat,opts);
};
window.catalystStartMock=function(){
 if(!DB.length)return toast('Question bank is still loading');
 const previous=cfg.seq;
 cfg.seq=0;cfg.g='all';cfg.t='all';cfg.ty='';cfg.mist=false;cfg.sav=false;cfg.dueOnly=false;cfg.rangeMode=false;cfg.n=Math.min(100,Math.max(1,DB.length));cfg.mode='exam';cfg.neg=.25;
 start();
 cfg.seq=previous;
};
window.addEventListener('popstate',function(event){
 let target=event.state&&event.state.catalyst?event.state.view:'home';
 if(target==='test'&&!T){if(pausedTest())resumeTest();else target='home';}
 if(v==='test'&&T&&target!=='test'){
  if(!confirm('Leave this test? Your answers will be saved so you can resume later.')){
   try{history.pushState({catalyst:true,view:'test'},'',location.pathname+location.search+location.hash)}catch(e){}
   return;
  }
  try{persistTest();clearInterval(T.tid)}catch(e){}
  T=null;
 }
 window.__catalystPop=true;
 v=target||'home';
 render();
 window.__catalystPop=false;
 lastView=v;
});
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&v!=='home'&&v!=='test'&&v!=='reading'){e.preventDefault();history.back()}
});
window.addEventListener('online',function(){if(typeof toast==='function')toast('Back online — cloud sync can resume')});
window.addEventListener('offline',function(){if(typeof toast==='function')toast('Offline mode — your local practice remains available')});
/* Load the independent speed-practice module after the core app is ready. */
const speedScript=document.createElement('script');speedScript.src='/speed-practice.js?v=1';speedScript.defer=true;document.body.appendChild(speedScript);
const staticGkScript=document.createElement('script');staticGkScript.src='/india-static-gk.js?v=3';staticGkScript.defer=true;document.body.appendChild(staticGkScript);
})();

/* Compact touch-first controls across the app. */
(function(){const compactStyle=document.createElement('style');compactStyle.textContent=`#app .btn,#app button.btn{min-height:36px;padding:8px 11px;font-size:13px;line-height:1.2;border-radius:11px}
#app .quick-grid{gap:8px}
#app .quick-grid .btn{min-height:38px;padding:9px 12px;font-size:13px;line-height:1.2}
#app .coach-actions{gap:7px}
#app .coach-actions .btn{min-height:36px;padding:8px 10px;font-size:12px}
#app .sync-action{appearance:none;-webkit-appearance:none;cursor:pointer;font:inherit;min-height:32px;padding:6px 10px;transition:transform .12s,opacity .12s}
#app .sync-action:active{transform:scale(.96)}
#app .sync-action:disabled{opacity:.65;cursor:wait}
#app .chip,#app .tag{font-size:11px;padding:5px 9px}
#app nav button{padding:6px 4px;min-height:48px;font-size:11px}
@media(max-width:420px){
 #app .quick-grid .btn{min-height:36px;padding:8px 9px;font-size:12px}
 #app .card{padding:14px}
 #app .coach-card{padding:14px}
}`;document.head.appendChild(compactStyle);})();

/* Catalyst English topic ticker: replaces the external current-affairs feed. */
(function(){
 'use strict';
 const css=document.createElement('style');
 css.textContent=`
 #catalyst-live{margin:12px 0;border:1px solid var(--bd,#dce3f2);border-radius:13px;background:var(--card,#fff);overflow:hidden;color:var(--tx,#172033)}
 #catalyst-live .cl-subject-switch{display:grid;grid-template-columns:1fr 1fr;gap:9px;padding:9px 10px 5px}
 #catalyst-live .cl-subject{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:43px;border:1px solid #354166;border-radius:13px;background:linear-gradient(145deg,#17213f,#121a32);color:#dce3ff;font:800 13px system-ui;letter-spacing:.02em;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s}
 #catalyst-live .cl-subject.active{border-color:#9b7bff;background:linear-gradient(135deg,#30235f,#1a2445);box-shadow:inset 0 0 0 1px rgba(167,139,250,.18)}
 #catalyst-live .cl-subject.math{border-color:#9c7bff;color:#fff;background:linear-gradient(110deg,#32206b,#202a58,#32206b);background-size:200% 100%;animation:cl-math-glow 2.4s ease-in-out infinite;box-shadow:0 0 9px rgba(167,139,250,.38),0 0 20px rgba(139,92,246,.24),inset 0 0 12px rgba(167,139,250,.12)}
 #catalyst-live .cl-subject.math.active{box-shadow:0 0 12px rgba(167,139,250,.65),0 0 26px rgba(139,92,246,.4),inset 0 0 14px rgba(167,139,250,.18)}
 #catalyst-live .cl-subject:active{transform:scale(.97)}
 @keyframes cl-math-glow{0%,100%{background-position:0% 50%;box-shadow:0 0 7px rgba(167,139,250,.32),0 0 16px rgba(139,92,246,.18)}50%{background-position:100% 50%;box-shadow:0 0 13px rgba(167,139,250,.7),0 0 25px rgba(139,92,246,.42)}}
 @media(prefers-reduced-motion:reduce){#catalyst-live .cl-subject.math{animation:none}}
 #catalyst-live .cl-head{display:flex;justify-content:space-between;align-items:center;padding:8px 11px 5px;font-size:11px;font-weight:800;letter-spacing:.08em}
 #catalyst-live .cl-live{color:#16a36a;display:inline-flex;align-items:center;gap:5px}
 #catalyst-live .cl-dot{width:7px;height:7px;border-radius:50%;background:#16a36a;box-shadow:0 0 0 3px #dcfce7}
 #catalyst-live .cl-window{display:block;overflow:hidden;white-space:nowrap;padding:5px 0 9px;touch-action:pan-x}
 #catalyst-live .cl-track{display:flex;align-items:center;gap:22px;width:max-content;min-width:max-content;animation:cl-marquee 26s linear infinite!important;animation-play-state:running!important;will-change:transform}
 #catalyst-live .cl-track:hover,#catalyst-live .cl-track:focus-within{animation-play-state:running!important}
 #catalyst-live .cl-item{border:1px solid var(--bd,#dce3f2);background:var(--bg,#f7f8fc);color:var(--tx,#263451);font:700 12px system-ui;cursor:pointer;padding:7px 11px;border-radius:20px}
 #catalyst-live .cl-item:before{content:'•';color:#16a36a;margin-right:7px}
 #catalyst-live .cl-foot{padding:0 11px 7px;color:var(--mu,#73809a);font:10px system-ui}
 @keyframes cl-marquee{from{transform:translate3d(0,0,0)}to{transform:translate3d(-50%,0,0)}}
 `;
 css.id='catalyst-live-style';
 if(!document.getElementById(css.id))document.head.appendChild(css);
 const topics=[
  {id:'prepositions',title:'Appropriate Prepositions'},
  {id:'phrasal',title:'Phrasal Verbs'},
  {id:'synonyms',title:'Synonyms'},
  {id:'antonyms',title:'Antonyms'}
 ];
 let host=null,observer=null;
 function openTopic(id){
  const cat=Array.isArray(CATS)&&CATS.find(c=>c.id===id);
  if(!cat){if(typeof toast==='function')toast('This topic is still loading. Please try again.');return}
  cfg.g=cat.g;chooseTopic(cat.id);
 }
 window.catalystOpenEnglishTickerTopic=openTopic;
 function ensure(){
  const root=document.getElementById('app');
  if(!root)return;
  const hero=root.querySelector('.hero');
  if(!hero){const stale=root.querySelector('#catalyst-live');if(stale)stale.remove();host=null;return}
  host=root.querySelector('#catalyst-live');
  if(!host){host=document.createElement('section');host.id='catalyst-live'}
  if(hero.nextElementSibling!==host)hero.insertAdjacentElement('afterend',host);
  draw();
 }
 /* Topics follow your progress (due revision, weak accuracy, unseen coverage) instead of a fixed list. */
 let liveKey='',liveVal=null;
 function liveTopics(){
  try{
   if(typeof coachRankTopics==='function'&&typeof ENG!=='undefined'&&Array.isArray(DB)&&DB.length&&S){
    const key=[DB.length,S.upd,typeof todayKey==='function'?todayKey():''].join('|');
    if(key!==liveKey){liveKey=key;liveVal=coachRankTopics(c=>ENG.has(c.g)&&!c.ng,6).map(c=>({id:c.id,title:String(c.name).replace(/\s*\(\d+\)\s*$/,'')}))}
    if(liveVal&&liveVal.length)return liveVal;
   }
  }catch(err){}
  return topics;
 }
 let activeSubject='eng';
 function draw(){
  if(!host||!host.isConnected)return;
  const english=liveTopics();
  const maths=(()=>{try{return (typeof catsOf==='function'?catsOf('sp-math'):CATS.filter(c=>c.g==='sp-math')).filter(c=>!c.ng).map(c=>({id:c.id,title:String(c.name).replace(/\\s*\\(\\d+\\)\\s*$/,'')}))}catch(e){return []}})();
  const list=activeSubject==='math'?maths:english;
  const repeated=list.concat(list);
  const heading=activeSubject==='math'?'MATHS PRACTICE TOPICS':'ENGLISH PRACTICE TOPICS';
  const content=list.length
   ?'<div class="cl-window"><div class="cl-track">'+repeated.map(x=>'<button class="cl-item" data-topic="'+x.id+'">'+esc(x.title)+'</button>').join('')+'</div></div><div class="cl-foot">Tap a topic to start practice · '+list.slice(0,3).map(x=>esc(x.title)).join(' · ')+'</div>'
   :'<div class="cl-foot">'+(activeSubject==='math'?'Open the complete Maths question bank and choose a topic.':'English topics are loading…')+'</div>';
  host.innerHTML='<div class="cl-subject-switch"><button type="button" class="cl-subject '+(activeSubject==='eng'?'active':'')+'" data-subject="eng"><span>📘</span> ENGLISH</button><button type="button" class="cl-subject math '+(activeSubject==='math'?'active':'')+'" data-subject="math"><span>🧮</span> MATHS <span aria-hidden="true">✦</span></button></div><div class="cl-head"><span>'+heading+'</span><span class="cl-live"><i class="cl-dot"></i> READY</span></div>'+content;
  host.querySelectorAll('.cl-subject').forEach(button=>button.addEventListener('click',()=>{activeSubject=button.dataset.subject;draw()}));
  host.querySelectorAll('.cl-item').forEach(button=>button.addEventListener('click',()=>openTopic(button.dataset.topic)));
  if(activeSubject==='math'&&!maths.length){const foot=host.querySelector('.cl-foot');if(foot){foot.style.cursor='pointer';foot.addEventListener('click',()=>chooseTopicGroup('sp-math'))}}
 }
 function watch(){
  const root=document.getElementById('app');
  if(root&&!observer){observer=new MutationObserver(()=>requestAnimationFrame(ensure));observer.observe(root,{childList:true})}
  ensure();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
})();
 
/* English grammar topic progression: record completed topics and offer the next one. */
(function(){
 'use strict';
 const topicBase=c=>String(c&&c.name||'').replace(/\s*[·•—-]\s*Set\s*\d+.*$/i,'').replace(/\s*\(\s*Set\s*\d+\s*\).*$/i,'').replace(/\s*\(\d+\)\s*$/,'').trim().toLowerCase();
 function englishTopics(){
  if(!Array.isArray(CATS))return [];
  return CATS.filter(c=>c&&!c.ng&&ENG.has(c.g));
 }
 function nextTopic(current){
  const list=englishTopics(),idx=list.findIndex(c=>c.id===current.id);
  if(idx<0||list.length<2)return null;
  const currentBase=topicBase(current),seen=new Set();
  for(let step=1;step<=list.length;step++){
   const c=list[(idx+step)%list.length],base=topicBase(c);
   if(!base||base===currentBase||seen.has(base))continue;
   seen.add(base);
   if(!(S.topicProgress||{})[base])return c;
  }
  for(let step=1;step<=list.length;step++){
   const c=list[(idx+step)%list.length];
   if(topicBase(c)!==currentBase)return c;
  }
  return null;
 }
 window.catalystNextEnglishTopic=function(){
  if(!R||!S)return;
  const current=CATS.find(c=>c.id===R.cat),next=current&&nextTopic(current);
  if(!next){toast('You have completed all English topics. Start revision or a fresh round!');return;}
  cfg.g=next.g;cfg.t=next.id;cfg.ty='';cfg.mist=false;cfg.sav=false;
  cfg.dueOnly=false;cfg.rangeMode=false;cfg.seq=0;cfg.n=25;cfg.mode='practice';
  start();scrollTo(0,0);
 };
 const previousRender=render;
 render=function(){
  previousRender.apply(this,arguments);
  if(v!=='result'||!R||R.mode==='exam')return;
  const current=CATS.find(c=>c.id===R.cat);
  if(!current||!ENG.has(current.g))return;
  const base=topicBase(current);
  if(!base)return;
  if(!S.topicProgress)S.topicProgress={};
  if(!S.topicProgress[base]){
   const score=calc(R);
   S.topicProgress[base]={name:current.name,completedAt:Date.now(),accuracy:score.r+score.w?Math.round(score.r/(score.r+score.w)*100):0};
   save();
  }
  const next=nextTopic(current),root=document.getElementById('app');
  if(!root||root.querySelector('#catalyst-next-topic'))return;
  const hero=root.querySelector('.hero');
  if(!hero)return;
  const card=document.createElement('section');
  card.id='catalyst-next-topic';card.className='card';
  card.style.cssText='border:1px solid #6652c7;background:linear-gradient(145deg,#20264a,#151d39);color:#f4f5ff;padding:15px';
  card.innerHTML='<div style="font-size:10px;letter-spacing:.12em;font-weight:800;color:#b9a5ff">TOPIC PROGRESSION</div>'+
   '<div style="font-size:15px;font-weight:800;margin:5px 0">✓ '+esc(current.name)+' challenge completed</div>'+
   (next?'<p style="font-size:12px;color:#c5ccef;margin:4px 0 12px">Next topic unlocked: <b>'+esc(next.name.replace(/\s*[·•—-]\s*Set\s*\d+.*$/i,''))+'</b></p><button class="btn" style="min-height:38px;padding:9px 12px;font-size:13px" onclick="catalystNextEnglishTopic()">Continue to next topic →</button>':'<p style="font-size:12px;color:#c5ccef">All English topics completed. You can start another revision round.</p>');
  hero.insertAdjacentElement('afterend',card);
 };
})();