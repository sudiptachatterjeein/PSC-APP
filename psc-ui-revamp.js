/* PSC-APP visual refresh v118: dedicated subject dashboards + compact icon-led home. */
(function(){
'use strict';
const style=document.createElement('style');
style.textContent=`
#app{max-width:1120px;margin-inline:auto;padding:clamp(12px,2.2vw,24px);padding-bottom:calc(92px + env(safe-area-inset-bottom))}
.home-intel{gap:16px}
.intel-header{align-items:center;gap:14px;padding:clamp(14px,2vw,22px);border:1px solid var(--bd);border-radius:22px;background:linear-gradient(135deg,color-mix(in srgb,var(--card) 92%,#1d7890 8%),var(--card))}
.intel-brand h1{font-size:clamp(23px,3vw,32px);letter-spacing:-.04em;margin:5px 0}
.intel-account{gap:8px}
.intel-coins{padding:8px 12px;border-radius:14px;background:var(--bg);border:1px solid var(--bd)}
.intel-progress{padding:14px 16px;border-radius:18px}
.intel-primary-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.intel-action{min-height:88px;border-radius:18px;padding:13px;gap:10px}
.intel-action-icon{width:38px;height:38px;display:grid;place-items:center;border-radius:13px;background:color-mix(in srgb,var(--accent) 16%,var(--card));font-size:20px}
.intel-action-text b{font-size:14px}.intel-action-text small{font-size:11px;line-height:1.35}
.intel-section-heading{margin:3px 0 0}
.intel-subjects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.intel-subject{min-height:138px;padding:16px;border:1px solid var(--bd);border-radius:20px;display:grid;grid-template-columns:46px 1fr;grid-template-rows:auto auto auto;align-items:center;gap:2px 12px;text-align:left;background:var(--card);transition:transform .18s,border-color .18s}
.intel-subject:active{transform:scale(.985)}
.intel-subject>span{grid-row:1/4;width:46px;height:46px;display:grid;place-items:center;border-radius:15px;font-size:24px;background:color-mix(in srgb,var(--accent) 18%,var(--card))}
.intel-subject b{font-size:17px}.intel-subject small{font-size:12px;color:var(--muted)}.intel-subject i{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.09em;color:var(--accent);margin-top:8px}
.intel-quick-tools{gap:8px}.intel-quick-tools button{border-radius:14px;padding:11px 9px;min-width:0}.intel-quick-tools button span{font-size:19px}
.subject-hub{display:grid;gap:16px}.subject-hub-head{display:flex;align-items:center;gap:13px;padding:18px;border:1px solid var(--bd);border-radius:22px;background:linear-gradient(135deg,var(--card),color-mix(in srgb,var(--accent) 9%,var(--card)))}
.subject-hub-icon{width:56px;height:56px;flex:none;border-radius:18px;display:grid;place-items:center;font-size:28px;background:color-mix(in srgb,var(--accent) 18%,var(--card))}
.subject-hub-head h1{font-size:25px;margin:0}.subject-hub-head p{margin:4px 0 0;color:var(--muted);font-size:13px}
.subject-hub-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
.subject-hub-stat{padding:13px;border:1px solid var(--bd);border-radius:16px;background:var(--card);min-width:0}
.subject-hub-stat strong{display:block;font-size:21px}.subject-hub-stat small{color:var(--muted);font-size:11px}
.subject-hub-section{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:2px 0}
.subject-hub-list{display:grid;gap:8px}
.subject-hub-topic{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px;border:1px solid var(--bd);border-radius:16px;background:var(--card);color:var(--tx)}
.subject-hub-topic .num{width:34px;height:34px;display:grid;place-items:center;border-radius:11px;background:var(--bg);font-weight:800;color:var(--accent)}
.subject-hub-topic .copy{flex:1;min-width:0}.subject-hub-topic b{display:block;font-size:14px}.subject-hub-topic small{display:block;color:var(--muted);font-size:11px;margin-top:3px}
.subject-hub-topic .arr{font-size:20px;color:var(--muted)}
.subject-hub-cta{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.subject-hub-cta button{border-radius:14px;padding:13px}
@media(max-width:650px){
 #app{padding:10px 12px calc(92px + env(safe-area-inset-bottom))}
 .intel-header{align-items:flex-start}.intel-brand p{font-size:12px}
 .intel-primary-actions{grid-template-columns:1fr 1fr}.intel-action{min-height:76px}
 .intel-action:first-child{grid-column:1/-1}
 .intel-subject{min-height:124px;padding:12px;grid-template-columns:38px 1fr;gap:2px 9px}
 .intel-subject>span{width:38px;height:38px;font-size:21px;border-radius:12px}
 .intel-subject b{font-size:15px}.intel-subject small{font-size:10px}.intel-subject i{font-size:9px}
 .intel-quick-tools{grid-template-columns:repeat(2,minmax(0,1fr))}
 .subject-hub-head{padding:14px}.subject-hub-head h1{font-size:21px}
 .subject-hub-stat{padding:10px}.subject-hub-stat strong{font-size:18px}
}
`;
document.head.appendChild(style);
let subjectHub=null;
const countFor=group=>{try{return DB.filter(q=>q&&q.c&&CATS.some(c=>c.id===q.c&&c.g===group)).length}catch(e){return 0}};
function subjectMarkup(group){
 const math=group==='sp-math',title=math?'Mathematics':'English',icon=math?'∑':'Aa',sub=math?'Arithmetic · Formula sheets · Chapter-wise MCQs':'Grammar · Vocabulary · Error correction · PYQs';
 const topics=(typeof catsOf==='function'?catsOf(group):[]).filter(x=>x&&x.id);
 const total=countFor(group);
 const logs=Array.isArray(S.answerLog)?S.answerLog:[];
 const attempted=logs.filter(a=>{const q=DB.find(x=>String(x.id)===String(a.questionId));return q&&CATS.some(c=>c.id===q.c&&c.g===group)}).length;
 const accuracy=(()=>{const a=logs.filter(x=>{const q=DB.find(z=>String(z.id)===String(x.questionId));return q&&CATS.some(c=>c.id===q.c&&c.g===group)});return a.length?Math.round(a.filter(x=>x.correct).length/a.length*100):0})();
 return `<div class="subject-hub">
 <button class="btn s g" style="justify-self:start" onclick="window.__pscSubjectHub=null;v='home';render();scrollTo(0,0)">← Home</button>
 <header class="subject-hub-head"><div class="subject-hub-icon">${icon}</div><div><h1>${title}</h1><p>${sub}</p></div></header>
 <div class="subject-hub-stats">
  <div class="subject-hub-stat"><strong>${total.toLocaleString('en-IN')}</strong><small>Questions available</small></div>
  <div class="subject-hub-stat"><strong>${attempted.toLocaleString('en-IN')}</strong><small>Attempted</small></div>
  <div class="subject-hub-stat"><strong>${accuracy}%</strong><small>Recorded accuracy</small></div>
 </div>
 <div class="subject-hub-cta">
  <button class="btn" onclick="window.__pscSubjectHub=null;cfg.g='${group}';cfg.t='all';cfg.ty='';cfg.mist=false;TS='topic';v='topics';render();scrollTo(0,0)">Start full subject →</button>
  <button class="btn g" onclick="window.__pscSubjectHub=null;cfg.g='${group}';cfg.t='all';cfg.ty='';cfg.mist=false;cfg.mode='exam';TS='topic';v='topics';render();scrollTo(0,0)">Mock practice</button>
 </div>
 <div class="subject-hub-section"><div><b>Chapters & topics</b><div class="mu" style="font-size:12px">Choose a chapter to see its practice setup</div></div><span class="tag">${topics.length} TOPICS</span></div>
 <div class="subject-hub-list">${topics.map((t,i)=>{const n=DB.filter(q=>q.c===t.id).length;return `<button class="subject-hub-topic" onclick="window.__pscSubjectHub=null;chooseTopic('${String(t.id).replace(/'/g,"\\'")}');scrollTo(0,0)"><span class="num">${String(i+1).padStart(2,'0')}</span><span class="copy"><b>${esc(t.name)}</b><small>${n.toLocaleString('en-IN')} questions · chapter practice</small></span><span class="arr">›</span></button>`}).join('')}</div>
 </div>`;
}
const originalRender=window.render;
if(typeof originalRender==='function'){
 window.render=function(){
  originalRender.apply(this,arguments);
  if(window.__pscSubjectHub){
   const app=document.getElementById('app');if(app)app.innerHTML=subjectMarkup(window.__pscSubjectHub);
  }
 };
}
const originalOpen=window.openDirectSubject;
window.openDirectSubject=function(group){
 if(group==='sp-math'||group==='gold'){
  window.__pscSubjectHub=group;
  if(typeof window.render==='function')window.render();
  window.scrollTo(0,0);return;
 }
 if(typeof originalOpen==='function')return originalOpen.apply(this,arguments);
};
function removePowerOption(root){
 (root||document).querySelectorAll('button,a,[role="button"]').forEach(el=>{
  const label=(el.innerText||el.getAttribute('aria-label')||'').trim();
  if(/power\s*(centre|center)/i.test(label)){el.remove();}
 });
}
removePowerOption();
new MutationObserver(()=>removePowerOption()).observe(document.body,{childList:true,subtree:true});
})();
