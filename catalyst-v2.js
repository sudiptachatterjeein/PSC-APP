/* Catalyst v242 — new Home, smart session, question list, progress saved by question ID, update notice.
   Loaded last, so it can replace pieces without touching older files. */
(function(){
'use strict';
if(typeof VIEWS==='undefined'||typeof S==='undefined'||typeof ACT==='undefined')return;
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svg=(d,w)=>'<svg width="'+(w||20)+'" height="'+(w||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const IC={flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 2 2 2 0-3-1-5 1-8z"/>',alert:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',bars:'<path d="M5 20V10M12 20V4M19 20v-7"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/>',chev:'<path d="M9 6l6 6-6 6"/>',flag:'<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>'};

/* ---------- 1. progress saved by question ID (survives adding / removing / re-ordering question files) ---------- */
const KEYS=['wrong','saved','savedAt','revision'];
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const idOf=i=>{const q=DB[i];return q&&q.id!=null?String(q.id):null};
let lastSeenLen=-1,lastSeenTail=null;
function syncToById(){
  if(S.byIdV!==1)return;
  const B=S.byId=S.byId||{};
  KEYS.forEach(k=>{
    const cur=S[k]||{},b=B[k]=B[k]||{};
    Object.keys(b).forEach(id=>{const i=qIndexOf(id);if(i>=0&&!has(cur,i))delete b[id]});   /* loaded question that no longer has progress */
    Object.keys(cur).forEach(i=>{const id=idOf(+i);if(id!==null)b[id]=cur[i]});
  });
  const seen=S.seen||[];
  if(seen.length!==lastSeenLen||seen[seen.length-1]!==lastSeenTail){
    const keep=(B.seen||[]).filter(id=>qIndexOf(id)<0);                                         /* ids of banks not loaded right now */
    B.seen=keep.concat(seen.map(idOf).filter(x=>x!==null)).slice(-20000);
    lastSeenLen=seen.length;lastSeenTail=seen[seen.length-1];
  }
}
function rebuildFromById(){
  if(S.byIdV!==1||!S.byId)return;
  const B=S.byId;
  KEYS.forEach(k=>{const out={},b=B[k]||{};Object.keys(b).forEach(id=>{const i=qIndexOf(id);if(i>=0)out[i]=b[id]});S[k]=out});
  S.seen=(B.seen||[]).map(qIndexOf).filter(i=>i>=0);
  lastSeenLen=-1;
}
function migrateToById(){
  if(S.byIdV===1||typeof PACKS==='undefined'||LOADED_PACKS.size<PACKS.length)return;   /* only when every bank is loaded, so every saved number maps to the right question */
  S.byIdV=1;S.byId={seen:[],wrong:{},saved:{},savedAt:{},revision:{}};
  try{syncToById();save()}catch(e){S.byIdV=0;console.warn('ID migration skipped',e)}
}
const _fin=window.finalizeQuestionData;
let primed=false;   /* first run of a session: saved numbers may belong to an older question order, so rebuild from IDs first and never sync from them */
if(typeof _fin==='function')window.finalizeQuestionData=function(){if(primed)syncToById();const r=_fin.apply(this,arguments);rebuildFromById();primed=true;if(S.byIdV!==1)migrateToById();return r};
const _save=window.save;
if(typeof _save==='function')window.save=function(){try{if(primed)syncToById()}catch(e){console.warn(e)}return _save.apply(this,arguments)};
const _lop=window.loadOptionalQuestionPacks;
if(typeof _lop==='function')window.loadOptionalQuestionPacks=function(){const p=_lop.apply(this,arguments);Promise.resolve(p).then(()=>migrateToById()).catch(()=>{});return p};
window.__pscById={syncToById,rebuildFromById,migrateToById};
try{if(typeof optionalPackLoad!=='undefined'&&optionalPackLoad)optionalPackLoad.then(()=>{if(primed)migrateToById()}).catch(()=>{})}catch(e){}

/* ---------- 2. smart session + home helpers ---------- */
let covKey='',cov={t:{},a:{}};
function coverage(){
  const attempted=S.attemptedIds||[],key=DB.length+':'+attempted.length;if(key===covKey)return cov;
  const att=new Set(attempted.map(String)),t={},a={};
  DB.forEach((q,i)=>{if(DUP.has(i))return;const g=CG[q.c];if(!g)return;t[g]=(t[g]||0)+1;if(att.has(String(q.id!=null?q.id:i)))a[g]=(a[g]||0)+1});
  covKey=key;cov={t,a};return cov;
}
function leastDone(){
  const c=coverage();let best=null,bp=2;
  GR.filter(g=>!g.special&&c.t[g.id]>=30).forEach(g=>{const p=(c.a[g.id]||0)/c.t[g.id];if(p<bp){bp=p;best=g}});
  return best;
}
const examDays=()=>{const v=localStorage.pscExamDate;if(!v)return null;const d=new Date(v+'T00:00:00');if(isNaN(d))return null;return Math.ceil((d-new Date().setHours(0,0,0,0))/86400000)};
QUESTION_ACTIONS.add('smart');QUESTION_ACTIONS.add('fresh');
ACT.smart=function(){
  const ids=[],add=(arr,n)=>{for(const i of arr){if(n<=0||ids.length>=20)break;if(DB[i]&&!DUP.has(i)&&!ids.includes(i)){ids.push(i);n--}}};
  add(shuffle(due()),6);
  const w=weak().filter(x=>x.p<70)[0];if(w)add(pickFresh(pool('all',w.c),8).ids,8);
  const g=leastDone();add(pickFresh(pool(g?g.id:'all','all'),20).ids,20-ids.length);
  if(ids.length<20)add(pickFresh(pool('all','all'),20).ids,20-ids.length);
  if(!ids.length)return toast('Questions are still loading. Try again in a moment.');
  launch(ids,'all',"Today's session");
};
ACT.fresh=function(d){startPractice(d.g||'all','all',20,false)};

/* ---------- 3. new Home ---------- */
const tileSpecs=[['English',g=>g.id==='eng'],['History',g=>/^history$/i.test(nm(g.name))&&!g.special],['Science',g=>g.id==='gs'],['Maths',g=>g.id==='sp-math'],['Current Affairs',g=>/current affairs/i.test(nm(g.name))],['Special',null]];
function tiles(){
  const c=coverage();
  return tileSpecs.map(([label,f])=>{
    let id='special',p=0;
    if(f){const g=GR.find(f);id=g?g.id:(label==='Maths'?'sp-math':'special');p=c.t[id]?Math.round((c.a[id]||0)/c.t[id]*100):0}
    else{let t=0,a=0;GR.filter(g=>g.special).forEach(g=>{t+=c.t[g.id]||0;a+=c.a[g.id]||0});p=t?Math.round(a/t*100):0}
    return '<button class="v2-tile" data-a="subject" data-g="'+E(id)+'"><b>'+label+'</b><i aria-hidden="true"><u style="width:'+p+'%"></u></i><small>'+p+'% done</small></button>';
  }).join('');
}
const row=(ic,tone,t,s,act,tail)=>'<button class="v2-row" '+act+'><span class="v2-ic '+tone+'">'+svg(IC[ic])+'</span><span class="v2-tx"><b>'+t+'</b><small>'+s+'</small></span>'+tail+'</button>';
VIEWS.home=function(){
  const hr=new Date().getHours(),nameS=S.name&&String(S.name).trim()?', '+E(String(S.name).trim()):'';
  const greeting=(hr<12?'Good morning':hr<17?'Good afternoon':'Good evening')+nameS;
  const goal=[50,100,200].includes(+S.dailyGoal)?+S.dailyGoal:50,n=todayN(),pct=Math.min(100,Math.round(n/goal*100));
  const R=31,C=2*Math.PI*R,dash=(C*pct/100).toFixed(1);
  const ring='<svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label="'+pct+' percent of daily goal done"><circle cx="38" cy="38" r="'+R+'" fill="none" stroke="var(--s2)" stroke-width="8"/><circle cx="38" cy="38" r="'+R+'" fill="none" stroke="var(--ac)" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+dash+' '+C.toFixed(1)+'" transform="rotate(-90 38 38)"/><text x="38" y="43" text-anchor="middle" font-size="16" font-weight="700" fill="var(--ink)">'+pct+'%</text></svg>';
  const days=examDays(),exam='<label class="v2-exam">'+(days===null?'Set your exam date':days>0?days+' days to exam':days===0?'Exam day':'Exam date passed')+'<input type="date" id="v2exam" value="'+E(localStorage.pscExamDate||'')+'" aria-label="Exam date"></label>';
  const rq=resumable(),rs=resumableStudy();
  const cont=rq?'<button class="v2-row v2-cont" data-a="resume"><span class="v2-tx"><b>Continue practice</b><small>'+E(rq.label)+' · '+rq.ch.filter(x=>x>=0).length+' of '+rq.ids.length+' answered</small></span>'+svg(IC.chev,18)+'</button>':rs?'<button class="v2-row v2-cont" data-a="rstudy"><span class="v2-tx"><b>Continue study</b><small>'+E(rs.label)+'</small></span>'+svg(IC.chev,18)+'</button>':'';
  const d=due().length,w=weak().filter(x=>x.p<70)[0],wc=w?CATS.find(x=>x.id===w.c):null,g=leastDone();
  let picks='';
  if(d)picks+=row('alert','warn','Mistakes due',d+' to review before you forget','data-a="mist" data-due="1"','<b class="v2-pill">'+d+'</b>');
  if(w)picks+=row('bars','',E('Weak topic: '+(wc?nm(wc.name):w.c)),w.p+'% accuracy · 25 questions','data-a="focus"',svg(IC.chev,18));
  if(g)picks+=row('book','','Fresh questions',E(nm(g.name))+' · 20 new','data-a="fresh" data-g="'+E(g.id)+'"',svg(IC.chev,18));
  const loading=(typeof PACKS!=='undefined'&&LOADED_PACKS.size<PACKS.length&&DB.length)?'<div class="v2-load" role="status" aria-live="polite">Loading question banks · '+LOADED_PACKS.size+' of '+PACKS.length+'</div>':'';
  return '<section class="v2-home"><header class="v2-top"><div><div class="v2-mu">'+greeting+'</div><h2 class="v2-h">Today\'s plan</h2></div><div class="v2-streak">'+svg(IC.flame,16)+(S.streak||0)+' day streak</div></header>'+cont+
   '<div class="v2-goal">'+ring+'<div><b>'+n+' of '+goal+' questions</b><span>'+(n<goal?(goal-n)+' to go today':'Goal complete')+'</span>'+exam+'</div></div>'+loading+
   (picks?'<h3 class="v2-sec">Picked for you</h3><div class="v2-list">'+picks+'</div>':'')+
   '<h3 class="v2-sec">Subjects</h3><div class="v2-tiles">'+tiles()+'</div>'+
   '<div id="home-intelligence-slot"></div>'+english7DayCard()+homeExtras()+'</section>'+
   '<div class="v2-cta"><button class="v2-go" data-a="smart"><span>Start today\'s session</span><em>20 Q · about 12 min</em></button></div>';
};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='v2exam'){if(e.target.value)localStorage.pscExamDate=e.target.value;else localStorage.removeItem('pscExamDate');if(view==='home')render()}});

/* ---------- 4. question list (palette), mark for review, haptics ---------- */
ACT.pal=function(){if(!Q)return;Q.pal=!Q.pal;render()};
ACT.flag=function(){if(!Q)return;Q.flags=Q.flags||{};Q.flags[Q.i]=!Q.flags[Q.i];persistQ();render()};
const _go=window.go;if(typeof _go==='function')window.go=function(){if(Q&&Q.pal)Q.pal=false;return _go.apply(this,arguments)};
const _pq=window.persistQ;if(typeof _pq==='function')window.persistQ=function(){const p=Q&&Q.pal;if(Q)delete Q.pal;try{return _pq.apply(this,arguments)}finally{if(Q&&p)Q.pal=p}};
const _pick=window.pick;
if(typeof _pick==='function')window.pick=function(k){
  const had=Q&&Q.ch?Q.ch[Q.i]:-1,r=_pick.apply(this,arguments);
  try{if(Q&&!Q.mock&&had<0&&Q.ch[Q.i]>=0&&navigator.vibrate&&localStorage.pscHaptic!=='0')navigator.vibrate(Q.ch[Q.i]===DB[Q.ids[Q.i]].a?12:[25,40,25])}catch(e){}
  return r;
};
function palette(){
  const n=Q.ids.length,fl=Q.flags||{};let cells='',marked=0;
  for(let k=0;k<n;k++){const a=Q.ch[k]>=0,f=!!fl[k];if(f)marked++;
    cells+='<button class="pc'+(k===Q.i?' cur':'')+(a?' ans':'')+(f?' flg':'')+'" data-a="go" data-i="'+k+'" aria-label="Question '+(k+1)+(a?', answered':', not answered')+(f?', marked for review':'')+'">'+(k+1)+'</button>'}
  const ans=Q.ch.filter(x=>x>=0).length;
  return '<div class="pal-layer" role="dialog" aria-modal="true" aria-label="Question list"><div class="pal-card"><div class="pal-h"><b>Questions</b><span>'+ans+' answered · '+(n-ans)+' left'+(marked?' · '+marked+' marked':'')+'</span><button data-a="pal" aria-label="Close question list">✕</button></div><div class="pal-grid">'+cells+'</div><div class="pal-k"><span><i class="ans"></i>Answered</span><span><i class="flg"></i>Marked</span><span><i></i>Not answered</span></div></div></div>';
}
const _quiz=VIEWS.quiz;
VIEWS.quiz=function(){
  let h=_quiz.apply(this,arguments);if(!Q)return h;
  const on=Q.flags&&Q.flags[Q.i];
  h=h.replace('<button class="btn o" data-a="go"','<button class="btn o qprev" aria-label="Previous question" data-a="go"');
  h=h.replace(/<span class="qbar-count">([^<]*)<\/span>/,'<button class="qflag'+(on?' on':'')+'" data-a="flag" aria-pressed="'+(!!on)+'" aria-label="Mark for review">'+svg(IC.flag,20)+'</button><button class="qbar-count qpal" data-a="pal" aria-label="Open question list">$1 '+svg(IC.grid,14)+'</button>');
  return Q.pal?h+palette():h;
};

/* ---------- 5. "new version ready" notice ---------- */
function showUpdate(){
  if(document.querySelector('.v2-upd'))return;
  const d=document.createElement('div');d.className='v2-upd';d.setAttribute('role','status');
  d.innerHTML='<span>A new version is ready</span><button type="button">Refresh</button>';
  d.querySelector('button').onclick=()=>location.reload();document.body.append(d);
}
if('serviceWorker'in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data&&e.data.type==='SHELL_UPDATED')showUpdate()});
try{if(typeof render==='function'&&view==='home')render()}catch(e){}
})();
