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

/* Dedicated English and Maths subject workspaces. */
(function(){
'use strict';
const escS=x=>String(x==null?'':x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=document.createElement('style');
st.textContent='#app .subj-page{max-width:1100px;margin:0 auto;padding:4px 0 28px}#app .subj-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 16px}#app .subj-hero{padding:20px;border:1px solid var(--bd,#dce3f2);border-radius:22px;background:linear-gradient(135deg,#17243f,#172b35 65%,#28204d);color:#f4f7ff;overflow:hidden}#app .subj-eyebrow{font-size:10px;letter-spacing:.16em;font-weight:850;color:#6ee7d3}#app .subj-hero h1{font-size:clamp(25px,5vw,36px);margin:7px 0}#app .subj-hero p{color:#c1d0df;font-size:13px;max-width:620px;margin:0}#app .subj-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:12px 0}#app .subj-metric{padding:12px;border:1px solid var(--bd,#dce3f2);border-radius:14px;background:var(--card,#fff);min-width:0}#app .subj-metric b{display:block;font-size:21px;font-weight:850}#app .subj-metric small{font-size:10px;color:var(--mu,#77839a)}#app .subj-layout{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(250px,.85fr);gap:12px;align-items:start}#app .subj-panel{padding:15px;border:1px solid var(--bd,#dce3f2);border-radius:17px;background:var(--card,#fff);min-width:0;margin:0 0 12px}#app .subj-panel h3{margin:0 0 4px;font-size:16px}#app .subj-muted{font-size:12px;color:var(--mu,#77839a);margin:4px 0 12px}#app .subj-heat{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin:10px 0}#app .subj-heat i{height:13px;border-radius:4px;background:#8793a7}#app .subj-heat i.good{background:#16a36a}#app .subj-heat i.mid{background:#d59a32}#app .subj-heat i.low{background:#d04d5d}#app .subj-topic{padding:11px 0;border-top:1px solid var(--bd,#e4e8ef)}#app .subj-topic-head{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12px}#app .subj-track{height:6px;border-radius:99px;background:var(--bg,#e9edf4);overflow:hidden;margin:7px 0}#app .subj-track i{display:block;height:100%;background:linear-gradient(90deg,#20a981,#62d5bc)}#app .subj-topic-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:7px}#app .subj-chip{border:1px solid var(--bd,#dce3f2);border-radius:10px;background:var(--bg,#f7f8fc);color:var(--tx,#172033);padding:7px 10px;font-size:11px;font-weight:750;cursor:pointer}#app .subj-chip.primary{background:#173d49;color:white;border-color:#285b65}#app .subj-rec{border:1px solid #3e6e70;background:linear-gradient(135deg,#142f39,#1c2942);color:#f2fffc;border-radius:15px;padding:13px;margin-top:10px}#app .subj-rec p{font-size:12px;color:#c0d7d5;margin:5px 0 10px}#app .subj-empty{padding:13px;border-radius:12px;background:var(--bg,#f6f7fb);font-size:12px;color:var(--mu,#77839a)}@media(max-width:700px){#app .subj-layout{grid-template-columns:1fr}#app .subj-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}#app .subj-heat{grid-template-columns:repeat(7,minmax(0,1fr))}#app .subj-hero{padding:16px}}';
document.head.appendChild(st);
let subject='eng';
function belongs(c){return c&&!c.ng&&(subject==='eng'?ENG.has(c.g):c.g==='sp-math')}
function name(){return subject==='eng'?'English':'Mathematics'}
function stats(){
 const map=new Map(),idx=new Map(DB.map((q,i)=>[String(q.id??i),i]));
 (S.answerLog||[]).slice(-2000).forEach(a=>{const i=idx.get(String(a.questionId));if(i===undefined)return;const c=CATS.find(x=>x.id===DB[i].c);if(!belongs(c))return;const z=map.get(c.id)||{n:0,r:0};z.n++;if(a.correct)z.r++;map.set(c.id,z)});
 return map;
}
function topics(){
 const m=stats();return CATS.filter(belongs).map(c=>{const a=m.get(c.id)||{n:0,r:0};return Object.assign({},c,{n:a.n,r:a.r,acc:a.n?Math.round(a.r/a.n*100):0,count:DB.reduce((n,q)=>n+(q.c===c.id?1:0),0)})}).filter(c=>c.count>0);
}
function idsFor(filter){return DB.map((q,i)=>({q,i})).filter(x=>belongs(CATS.find(c=>c.id===x.q.c))&&(!filter||filter(x))).map(x=>x.i)}
function startIds(ids,label){
 if(!ids.length)return toast('No questions are available in this section yet.');
 cfg.g=subject==='math'?'sp-math':'all';cfg.t='all';cfg.ty='';cfg.mist=false;cfg.sav=false;cfg.dueOnly=false;cfg.rangeMode=false;cfg.n=Math.min(50,ids.length);cfg.mode='practice';
 launch(ids.slice(0,Math.min(50,ids.length)),'subject-'+subject,{dur:Math.max(600,Math.min(50,ids.length)*35),note:label});
}
function topicPractice(id){const c=CATS.find(x=>x.id===id);if(!c)return;cfg.g=c.g;cfg.t=c.id;cfg.ty='';cfg.mist=false;cfg.sav=false;cfg.dueOnly=false;cfg.rangeMode=false;cfg.n=25;cfg.mode='practice';start();scrollTo(0,0)}
function renderPage(){
 const ts=topics(),attempted=ts.reduce((n,x)=>n+x.n,0),correct=ts.reduce((n,x)=>n+x.r,0),acc=attempted?Math.round(correct/attempted*100):0;
 const due=Object.keys(S.wrong||{}).filter(k=>S.wrong[k]&&S.wrong[k].n>0&&DB[+k]&&belongs(CATS.find(c=>c.id===DB[+k].c))).length;
 const weak=ts.filter(x=>x.n>=5).sort((a,b)=>a.acc-b.acc)[0],unseen=ts.filter(x=>!x.n).length;
 const rec=weak&&weak.acc<80?{title:'Priority: '+weak.name,desc:weak.acc+'% accuracy across '+weak.n+' answers. Rebuild accuracy with a focused 25-question round.',id:weak.id,label:'Practise weak topic'}:unseen?{title:'Explore an untouched topic',desc:unseen+' topics have no recorded attempts yet. Start with a short topic test.',id:ts.find(x=>!x.n).id,label:'Start a new topic'}:{title:'Keep your '+name()+' skills active',desc:'Complete a fresh practice set and review every incorrect answer.',id:null,label:'Start mixed practice'};
 const ordered=ts.slice().sort((a,b)=>(a.n?0:1)-(b.n?0:1)||a.acc-b.acc||a.name.localeCompare(b.name));
 const heat=ordered.slice(0,48).map(x=>'<i class="'+(x.n<1?'':x.acc>=80?'good':x.acc>=60?'mid':'low')+'" title="'+escS(x.name)+' · '+(x.n?x.acc+'%':'Not attempted')+'"></i>').join('');
 const list=ordered.map(x=>'<div class="subj-topic"><div class="subj-topic-head"><b>'+escS(x.name)+'</b><span>'+(x.n?x.acc+'% · '+x.n+' Q':'Not attempted')+'</span></div><div class="subj-track"><i style="width:'+x.acc+'%"></i></div><div class="subj-topic-actions"><button class="subj-chip primary" data-topic="'+escS(x.id)+'">Practise 25</button><span class="subj-muted">'+x.count.toLocaleString('en-IN')+' questions in bank</span></div></div>').join('');
 const label=name(),emoji=subject==='math'?'🧮':'📘';
 return '<main class="subj-page"><div class="subj-top"><button class="btn s g" id="subj-home">← Dashboard</button><span class="tag">SUBJECT WORKSPACE</span></div><section class="subj-hero"><div class="subj-eyebrow">CATALYST · '+label.toUpperCase()+' COMMAND CENTRE</div><h1>'+emoji+' '+label+'</h1><p>Your complete '+label+' workspace: question bank, personal analysis, knowledge heatmap, smart suggestions and focused practice.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:15px"><button class="btn" id="subj-start">Start '+label+' practice →</button><button class="btn g" id="subj-review">Review mistakes · '+due+'</button></div></section><div class="subj-metrics"><div class="subj-metric"><b>'+attempted.toLocaleString('en-IN')+'</b><small>Answers attempted</small></div><div class="subj-metric"><b>'+acc+'%</b><small>Overall accuracy</small></div><div class="subj-metric"><b>'+ts.length+'</b><small>Available topics</small></div><div class="subj-metric"><b>'+due+'</b><small>Open mistakes</small></div></div><div class="subj-layout"><div><section class="subj-panel"><h3>Knowledge heatmap</h3><p class="subj-muted">Green = strong · amber = developing · red = needs work · grey = not attempted.</p><div class="subj-heat">'+(heat||'<i></i>')+'</div><p class="subj-muted">'+ts.filter(x=>x.n&&x.acc>=80).length+' strong · '+ts.filter(x=>x.n&&x.acc>=60&&x.acc<80).length+' developing · '+ts.filter(x=>x.n&&x.acc<60).length+' needs work · '+unseen+' untouched</p></section><section class="subj-panel"><h3>Complete '+label+' syllabus</h3><p class="subj-muted">Every available topic from the loaded question bank. Select a topic to open its existing practice setup.</p>'+(list||'<div class="subj-empty">The subject question bank is loading or has no tagged topics.</div>')+'</section></div><aside><section class="subj-panel"><h3>Smart suggestion</h3><p class="subj-muted">Recommendations use your saved answer history, not guesses.</p><div class="subj-rec"><b>'+escS(rec.title)+'</b><p>'+escS(rec.desc)+'</p><button class="subj-chip primary" id="subj-recommend">'+rec.label+' →</button></div></section><section class="subj-panel"><h3>Practice studio</h3><p class="subj-muted">Choose a structured session.</p><div style="display:grid;gap:8px"><button class="subj-chip primary" id="subj-25">Quick practice · 25 Q</button><button class="subj-chip" id="subj-50">Deep practice · 50 Q</button><button class="subj-chip" id="subj-all">Full subject bank · first 50</button><button class="subj-chip" id="subj-weak">Weak topics only</button></div></section><section class="subj-panel"><h3>Progress insight</h3><p class="subj-muted">'+(attempted?'You have answered '+attempted+' '+label+' questions with '+acc+'% accuracy. '+(weak?'Current focus: '+weak.name+'.':'Build at least five attempts per topic for stronger analysis.'):'Your analysis will become meaningful after you answer questions in this subject.')+'</p></section></aside></div></main>';
}
function open(which){subject=which==='math'?'math':'eng';v='subject-hub';render();scrollTo(0,0)}
window.catalystOpenSubject=open;
window.catalystSubjectHome=function(){v='home';render();scrollTo(0,0)};
const oldRender=render;
render=function(){if(v==='subject-hub'){if(!user&&!guestMode){v='home';return oldRender.apply(this,arguments)}$('#nav').style.display='none';$('#app').innerHTML=renderPage();wire();return}return oldRender.apply(this,arguments)};
function wire(){
 const root=document.getElementById('app');if(!root)return;
 root.querySelector('#subj-home')?.addEventListener('click',window.catalystSubjectHome);
 root.querySelector('#subj-start')?.addEventListener('click',()=>startIds(idsFor(),'Starting '+name()+' practice'));
 root.querySelector('#subj-all')?.addEventListener('click',()=>startIds(idsFor(),'Full '+name()+' practice'));
 root.querySelector('#subj-review')?.addEventListener('click',()=>{const ids=Object.keys(S.wrong||{}).map(Number).filter(i=>DB[i]&&belongs(CATS.find(c=>c.id===DB[i].c)));startIds(ids,'Review '+name()+' mistakes')});
 root.querySelector('#subj-25')?.addEventListener('click',()=>startIds(idsFor().slice(0,25),'Quick '+name()+' practice'));
 root.querySelector('#subj-50')?.addEventListener('click',()=>startIds(idsFor().slice(0,50),'Deep '+name()+' practice'));
 root.querySelector('#subj-weak')?.addEventListener('click',()=>{const w=topics().filter(x=>x.n>=5&&x.acc<75).sort((a,b)=>a.acc-b.acc)[0];if(!w)return toast('No weak topics detected yet.');topicPractice(w.id)});
 root.querySelector('#subj-recommend')?.addEventListener('click',()=>{const ts=topics(),w=ts.filter(x=>x.n>=5).sort((a,b)=>a.acc-b.acc)[0],u=ts.find(x=>!x.n);if(w&&w.acc<80)topicPractice(w.id);else if(u)topicPractice(u.id);else startIds(idsFor(),'Mixed '+name()+' practice')});
 root.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>topicPractice(b.dataset.topic)));
}
})();
/* Dashboard entry cards for the dedicated subject workspaces. */
(function(){
 const prior=render;
 function mount(){
  if(v!=='home')return;
  const root=document.getElementById('app');
  if(!root||root.querySelector('#catalyst-subject-launcher'))return;
  const hero=root.querySelector('.hero');if(!hero)return;
  const box=document.createElement('section');
  box.id='catalyst-subject-launcher';
  box.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0';
  box.innerHTML='<button type="button" class="btn" data-subject-open="eng" style="min-height:58px;text-align:left;background:linear-gradient(120deg,#183c4b,#172a40);border:1px solid #39717b">📘 ENGLISH<small style="display:block;font-size:10px">Grammar · vocabulary · analysis</small></button><button type="button" class="btn" data-subject-open="math" style="min-height:58px;text-align:left;background:linear-gradient(120deg,#30205d,#1c2850);border:1px solid #9275df;box-shadow:0 0 15px #8b5cf644">🧮 MATHS<small style="display:block;font-size:10px">Arithmetic · speed · analysis</small></button>';
  box.addEventListener('click',e=>{const b=e.target.closest('[data-subject-open]');if(b)window.catalystOpenSubject(b.dataset.subjectOpen)});
  hero.insertAdjacentElement('afterend',box);
 }
 render=function(){const out=prior.apply(this,arguments);if(v==='home')requestAnimationFrame(mount);return out};
 if(v==='home')requestAnimationFrame(mount);
})();


/* Fixed subject launch tiles: tap to open the dedicated chapter workspace.
   These are ordinary dashboard tiles, never a horizontal carousel or swipe strip. */
(function(){
 'use strict';
 const css=document.createElement('style');
 css.textContent='#app #catalyst-subject-launcher{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important;width:100%;overflow:visible!important;transform:none!important;scroll-snap-type:none!important;touch-action:pan-y!important}#app #catalyst-subject-launcher [data-subject-open]{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:5px;width:100%;min-width:0;min-height:66px;padding:12px 14px;border-radius:15px;text-align:left;white-space:normal;transform:none!important;scroll-snap-align:none!important}#app #catalyst-subject-launcher [data-subject-open] small{font-size:10px;line-height:1.35;opacity:.82;font-weight:600}@media(max-width:360px){#app #catalyst-subject-launcher{gap:7px!important}#app #catalyst-subject-launcher [data-subject-open]{padding:10px;min-height:60px;font-size:12px}}';
 document.head.appendChild(css);
 function mountFixed(){
  if(v!=='home')return;
  const root=document.getElementById('app');if(!root)return;
  let box=root.querySelector('#catalyst-subject-launcher');
  if(!box){
   const hero=root.querySelector('.hero');if(!hero)return;
   box=document.createElement('section');box.id='catalyst-subject-launcher';
   hero.insertAdjacentElement('afterend',box);
  }
  box.innerHTML='<button type="button" class="btn" data-subject-open="math" aria-label="Open Mathematics chapters" style="background:linear-gradient(120deg,#30205d,#1c2850);border:1px solid #9275df;box-shadow:0 0 14px #8b5cf633">🧮 MATHEMATICS<small>Arithmetic · chapters · analysis</small></button><button type="button" class="btn" data-subject-open="eng" aria-label="Open English chapters" style="background:linear-gradient(120deg,#183c4b,#172a40);border:1px solid #39717b">📘 ENGLISH<small>Grammar · chapters · analysis</small></button>';
  if(!box.dataset.bound){
   box.addEventListener('click',e=>{const b=e.target.closest('[data-subject-open]');if(b){e.preventDefault();e.stopPropagation();window.catalystOpenSubject(b.dataset.subjectOpen)}});
   box.dataset.bound='1';
  }
 }
 const previous=render;
 render=function(){const out=previous.apply(this,arguments);if(v==='home')requestAnimationFrame(mountFixed);return out};
 if(v==='home')requestAnimationFrame(mountFixed);
})();


/* Restore the main app authentication entry points used by the login and profile screens. */
(function(){
 'use strict';
 function authMessage(e){
  const code=e&&e.code||'';
  const messages={
   'auth/unauthorized-domain':'This website domain is not authorised in Firebase. Add the current app domain under Firebase Authentication → Settings → Authorised domains.',
   'auth/operation-not-allowed':'Google sign-in is disabled in Firebase. Enable the Google provider in Authentication → Sign-in method.',
   'auth/popup-blocked':'The browser blocked the Google sign-in popup. Please allow popups or retry.',
   'auth/popup-closed-by-user':'Google sign-in was cancelled before completion.',
   'auth/cancelled-popup-request':'Another sign-in window is already open. Please try again.',
   'auth/network-request-failed':'Network connection failed. Check your internet and try again.',
   'auth/invalid-credential':'The sign-in response was invalid. Please retry.',
   'auth/account-exists-with-different-credential':'An account already exists with this email using another sign-in method. Sign in with that method first.',
   'auth/email-already-in-use':'An account already exists for this email address.',
   'auth/invalid-email':'Enter a valid email address.',
   'auth/user-not-found':'No account was found for this email.',
   'auth/wrong-password':'The password is incorrect.',
   'auth/weak-password':'Choose a password with at least 6 characters.',
   'auth/too-many-requests':'Too many attempts. Wait a little and try again.'
  };
  return messages[code]||((e&&e.message)||'Sign-in failed. Please try again.');
 }
 window.authMessage=authMessage;
 window.login=async function(mode){
  if(!fb||!fb.auth){authError='Sign-in service is still loading. Please wait a moment and try again.';render();return}
  if(!navigator.onLine){authError='You are offline. Connect to the internet to sign in.';render();return}
  authError='';
  const buttons=[...document.querySelectorAll('button[onclick*="login("]')];
  buttons.forEach(b=>{b.disabled=true;b.dataset.authBusy='1'});
  try{
   if(mode==='g'){
    const provider=new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    // Try the same-origin popup flow first on mobile, desktop and installed PWA.
    // Redirect is retained as a fallback for browsers that block popups.
    try{
     await fb.auth.signInWithPopup(provider);
     return;
    }catch(e){
     if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment','auth/web-storage-unsupported','auth/cancelled-popup-request'].includes(e.code)){
      await fb.auth.signInWithRedirect(provider);
      return;
     }
     throw e;
    }
   }else{
    const email=(document.getElementById('em')||{}).value?.trim()||'';
    const password=(document.getElementById('pw')||{}).value||'';
    if(!email||!password)throw Object.assign(new Error('Enter your email address and password.'),{code:'auth/invalid-input'});
    if(mode==='new'){
     if(password.length<6)throw Object.assign(new Error('Choose a password with at least 6 characters.'),{code:'auth/weak-password'});
     await fb.auth.createUserWithEmailAndPassword(email,password);
    }else await fb.auth.signInWithEmailAndPassword(email,password);
   }
  }catch(e){
   console.error('Catalyst sign-in failed',e);
   authError=e&&e.code==='auth/invalid-input'?e.message:authMessage(e);
   render();
  }finally{
   buttons.forEach(b=>{b.disabled=false;delete b.dataset.authBusy});
  }
 };
})();
