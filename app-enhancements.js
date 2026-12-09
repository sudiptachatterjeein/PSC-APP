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
 const first=weak[0];
 let heading='Build your consistency',detail='No urgent revision detected. Continue with a fresh mixed practice set to strengthen recall.',action='catalystStartFresh()',label='Start smart practice';
 if(due){heading='Revision is due';detail=due+' previously missed question'+(due===1?' is':'s are')+' ready for spaced revision. Review these before starting new material.';action='startDueReview()';label='Review due questions'}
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

/* Catalyst Smart Live Updates ticker */
(function(){
 'use strict';
 const css=document.createElement('style');
 css.textContent=`
 #catalyst-live{margin:12px 0;border:1px solid var(--bd,#dce3f2);border-radius:13px;background:var(--card,#fff);overflow:hidden;color:var(--tx,#172033)}
 #catalyst-live .cl-head{display:flex;align-items:center;justify-content:space-between;padding:8px 11px 5px;font-size:11px;font-weight:800;letter-spacing:.08em}
 #catalyst-live .cl-live{color:#dc2626;display:inline-flex;align-items:center;gap:5px}
 #catalyst-live .cl-dot{width:7px;height:7px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px #fee2e2}
 #catalyst-live .cl-window{overflow:hidden;white-space:nowrap;padding:5px 0 9px}
 #catalyst-live .cl-track{display:inline-flex;align-items:center;gap:30px;min-width:max-content;animation:cl-marquee 42s linear infinite}
 #catalyst-live .cl-track:hover{animation-play-state:paused}
 #catalyst-live .cl-item{border:0;background:transparent;color:var(--tx,#263451);font:600 12px system-ui;cursor:pointer;padding:3px 0}
 #catalyst-live .cl-item:before{content:'•';color:#6d5ce7;margin-right:8px}
 #catalyst-live .cl-foot{display:flex;justify-content:space-between;padding:0 11px 7px;color:var(--mu,#73809a);font:10px system-ui}
 @keyframes cl-marquee{from{transform:translateX(-45%)}to{transform:translateX(0)}}
 @media(prefers-reduced-motion:reduce){#catalyst-live .cl-track{animation:none;white-space:normal;flex-wrap:wrap;padding:4px 10px}}
 `;
 css.id='catalyst-live-style';
 if(!document.getElementById(css.id))document.head.appendChild(css);
 const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const appItems=[
  {title:'Catalyst practice coach: adaptive weak-topic practice',url:''},
  {title:'New practice challenges and question-bank improvements',url:''}
 ];
 let headlines=[],lastRefresh=0,host=null,observer=null,refreshing=false,feedError=false;
 function ensure(){
  const root=document.getElementById('app');
  if(!root)return;
  const hero=root.querySelector('.hero');
  if(!hero){
   const stale=root.querySelector('#catalyst-live');
   if(stale)stale.remove();
   host=null;
   return;
  }
  host=root.querySelector('#catalyst-live');
  if(!host){host=document.createElement('section');host.id='catalyst-live';}
  if(hero.nextElementSibling!==host)hero.insertAdjacentElement('afterend',host);
  draw();
 }
 function draw(){
  if(!host||!host.isConnected)return;
  const all=[...headlines.slice(0,12).map(x=>({...x,kind:'CURRENT AFFAIRS'})),...appItems];
  const repeated=all.concat(all);
  host.innerHTML='<div class="cl-head"><span>CATALYST LIVE UPDATES</span><span class="cl-live"><i class="cl-dot"></i> LIVE</span></div><div class="cl-window"><div class="cl-track">'+repeated.map((x,i)=>'<button class="cl-item" data-i="'+(i%all.length)+'">'+esc(x.title)+'</button>').join('')+'</div></div><div class="cl-foot"><span>Current Affairs · App Updates</span><span>'+(lastRefresh?'Updated '+new Date(lastRefresh).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):(feedError?'Feed reconnecting…':'Loading current affairs…'))+'</span></div>';
  host.querySelectorAll('.cl-item').forEach(b=>b.addEventListener('click',()=>{const x=all[+b.dataset.i];if(x&&x.url)window.open(x.url,'_blank','noopener');else if(x)alert(x.title)}));
 }
 async function refresh(){
  if(refreshing)return;
  refreshing=true;
  const rss='https://news.google.com/rss/search?q=India+current+affairs+when%3A7d&hl=en-IN&gl=IN&ceid=IN%3Aen';
  const sources=[
   'https://proxy.cors.dev/'+rss,
   'https://api.allorigins.win/raw?url='+encodeURIComponent(rss)
  ];
  try{
   let parsed=[];
   for(const url of sources){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
    try{
     const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
     if(!response.ok)throw Error('Feed unavailable: '+response.status);
     const xml=new DOMParser().parseFromString(await response.text(),'text/xml');
     if(xml.querySelector('parsererror'))throw Error('Invalid news feed');
     parsed=[...xml.querySelectorAll('item')].slice(0,12).map(n=>({title:n.querySelector('title')?.textContent?.trim(),url:n.querySelector('link')?.textContent?.trim()})).filter(x=>x.title&&x.url);
     if(!parsed.length)throw Error('No current-affairs headlines returned');
     break;
    }catch(sourceError){console.warn('Catalyst feed source failed; trying backup.',sourceError)}
    finally{clearTimeout(timer)}
   }
   if(!parsed.length)throw Error('All current-affairs feed sources failed');
   headlines=parsed;lastRefresh=Date.now();feedError=false;
  }catch(e){feedError=true;console.warn('Catalyst current-affairs feed unavailable; retaining last successful headlines.',e)}
  finally{refreshing=false;ensure();}
 }
 function watch(){
  const root=document.getElementById('app');
  if(root&&!observer){observer=new MutationObserver(()=>requestAnimationFrame(ensure));observer.observe(root,{childList:true});}
  ensure();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch,{once:true});else watch();
 refresh();
 setInterval(refresh,5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastRefresh>5000)refresh()});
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