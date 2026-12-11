/* Catalyst English Hub: chapter-wise rules with examples, phrasal verbs, appropriate prepositions and topic-wise practice.
   Loaded after the main script, so it shares its globals (VIEWS, TT, ACT, DB, CATS, GR, CNT, render, esc, nm). */
(function(){
'use strict';
let GD=null,REF=null,loading=false;
const E={tab:'rules',q:''},low=s=>String(s||'').toLowerCase();
function load(){if(loading)return;loading=true;
 Promise.all([fetch('guide.json').then(r=>r.json()),fetch('english_ref.json').then(r=>r.json())])
 .then(([g,r])=>{GD=g;REF=r;if(view==='ehub')render()}).catch(()=>{loading=false;if(view==='ehub')render()})}
const hit=(q,...f)=>!q||f.some(x=>low(x).includes(q));
const mark=k=>k==='X'?'<b class="eh-x">✗</b>':k==='OK'?'<b class="eh-ok">✓</b>':'<b>•</b>';
function rules(q){
 const cat=(GD.cat||{});
 const out=GD.chapters.map(c=>{
  const rs=c.rules.filter(r=>hit(q,c.title,r.text,(r.ex||[]).map(e=>e.t).join(' ')));
  if(!rs.length)return'';
  const t=CATS.find(x=>x.id===cat[c.id]),btn=t&&CNT[t.id]?`<button class="btn o eh-pr" data-a="open" data-g="${esc(t.g)}" data-t="${esc(t.id)}">Practise this chapter (${CNT[t.id]})</button>`:'';
  return`<details class="card eh-ch"${q?' open':''}><summary><b>${c.n}. ${esc(c.title)}</b><small>${rs.length} rules</small></summary>${rs.map(r=>`<div class="eh-rule"><p><b>${r.n}.</b> ${esc(r.text)}</p>${(r.ex||[]).map(e=>`<div class="eh-ex">${mark(e.k)}<span>${esc(e.t)}</span></div>`).join('')}</div>`).join('')}${btn}</details>`}).join('');
 return out||'<p class="empty">No rule matches your search.</p>'}
function phrasal(q){
 const rs=REF.pv.filter(r=>hit(q,r[0],r[1],r[2]));
 return rs.length?`<div class="card eh-tb"><p class="mu">${rs.length} phrasal verbs, A to Z. Each has a meaning and an example sentence.</p>${rs.map(r=>`<div class="eh-row"><b>${esc(r[0])}</b><span>${esc(r[1])}</span><em>${esc(r[2])}</em></div>`).join('')}</div><button class="btn" data-a="ehprac" data-t="sp-pv">Practise phrasal verbs</button>`:'<p class="empty">No phrasal verb matches your search.</p>'}
function preps(q){
 const body=REF.prep.map(([g,rows])=>{
  const rs=rows.filter(r=>hit(q,r[0],r[1],r[2],g));if(!rs.length)return'';
  const wide=g==='Time and place'||g==='Fixed phrases';
  return`<details class="card eh-ch"${q||g===REF.prep[0][0]?' open':''}><summary><b>${esc(g)}</b><small>${rs.length}</small></summary>${rs.map(r=>`<div class="eh-row"><b>${esc(r[0])} <i>${esc(r[1])}</i></b><em>${esc(r[2])}</em></div>`).join('')}</details>`}).join('');
 return(body||'<p class="empty">No preposition matches your search.</p>')+'<button class="btn" data-a="ehprac" data-t="prep">Practise prepositions</button>'}
function practice(){
 const re=/english|error|grammar|idiom|phrasal|preposition|one word|spell|synonym|antonym|vocab/i;
 const gs=GR.filter(g=>g.id==='eng'||re.test(g.name||'')).map(g=>({g,cs:CATS.filter(c=>c.g===g.id&&CNT[c.id])})).filter(x=>x.cs.length);
 return gs.map((x,i)=>`<details class="card eh-ch"${i===0?' open':''}><summary><b>${esc(nm(x.g.name))}</b><small>${x.cs.length} topics</small></summary><div class="list">${x.cs.map(c=>`<button data-a="open" data-g="${esc(x.g.id)}" data-t="${esc(c.id)}"><span>${esc(nm(c.name))}</span><small>${CNT[c.id]}</small></button>`).join('')}</div></details>`).join('')||'<p class="empty">No English topics loaded yet.</p>'}
function tables(q){
 const v=GD.verbs.filter(r=>hit(q,...r)),p=GD.plurals.filter(r=>hit(q,...r));
 return`<div class="card eh-tb"><b>Irregular verbs</b><div class="eh-v3"><i>V1</i><i>V2</i><i>V3</i>${v.map(r=>r.map(x=>`<span>${esc(x)}</span>`).join('')).join('')}</div></div><div class="card eh-tb"><b>Tricky plurals</b><div class="eh-v3 eh-v2">${p.map(r=>r.map(x=>`<span>${esc(x)}</span>`).join('')).join('')}</div></div>`}
function body(){
 if(!GD||!REF){load();return'<p class="empty">Loading English guide…</p>'}
 const q=low(E.q).trim();
 return E.tab==='rules'?'<div class="card eh-intro"><b>English Error Correction Rulebook</b><small>'+GD.chapters.length+' chapters · '+GD.chapters.reduce((n,c)=>n+c.rules.length,0)+' rules · searchable explanations and correct/incorrect examples</small></div>'+rules(q):E.tab==='pv'?phrasal(q):E.tab==='prep'?preps(q):E.tab==='tbl'?tables(q):practice()}
function ehubV(){
 const T=[['rules','Error Rules'],['pv','Phrasal'],['prep','Prepositions'],['tbl','Tables'],['prac','Practice']];
 return`<div class="row" style="margin-bottom:10px"><button class="btn o" style="width:auto;padding:9px 14px" data-a="go" data-v="practice">‹ Back</button><b style="flex:1">📘 English Hub</b></div>
 <div class="seg eh-seg">${T.map(([k,l])=>`<button class="${E.tab===k?'on':''}" data-a="etab" data-t="${k}">${l}</button>`).join('')}</div>
 ${E.tab==='prac'?'':`<input id="ehq" type="search" placeholder="${E.tab==='rules'?'Search rules, e.g. since, each, lest…':'Search…'}" value="${esc(E.q)}" autocomplete="off" style="margin:10px 0">`}
 <div id="ehl" style="margin-top:10px">${body()}</div>`}
VIEWS.ehub=ehubV;TT.ehub='English Hub';
Object.assign(ACT,{
 ehub(){view='ehub';render();scrollTo(0,0)},
 etab(d){E.tab=d.t;E.q='';render();scrollTo(0,0)},
 ehprac(d){const c=d.t==='prep'?CATS.find(x=>/^prep/.test(x.id)&&CNT[x.id])||CATS.find(x=>/prepos/i.test(x.name)&&CNT[x.id]):CATS.find(x=>x.id===d.t&&CNT[x.id])||CATS.find(x=>/phrasal/i.test(x.name)&&CNT[x.id]);
  if(!c)return toast('Questions for this topic are not loaded yet');ACT.open({g:c.g,t:c.id})}});
document.addEventListener('input',e=>{if(e.target.id!=='ehq')return;E.q=e.target.value;const l=$('#ehl');if(l)l.innerHTML=body()});
const st=document.createElement('style');st.textContent=`
.eh-seg{overflow-x:auto;white-space:nowrap}.eh-intro{display:grid;gap:4px;border-left:3px solid var(--ac)}.eh-intro small{color:var(--mu);font-size:12px;line-height:1.45}.eh-ch{padding:0;margin:0 0 10px;overflow:hidden}
.eh-ch>summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px;cursor:pointer}.eh-ch>summary::-webkit-details-marker{display:none}
.eh-ch>summary small{color:var(--mu)}.eh-ch[open]>summary{border-bottom:1px solid var(--bd)}.eh-ch>.list{padding:8px}
.eh-rule{padding:12px 14px;border-bottom:1px solid var(--bd)}.eh-rule p{margin:0 0 6px;line-height:1.45}
.eh-ex{display:flex;gap:8px;align-items:flex-start;padding:3px 0;font-size:14px;line-height:1.4}.eh-x{color:#d76c68}.eh-ok{color:#4caf83}
.eh-pr{margin:12px 14px 14px;width:auto}.eh-tb{margin-bottom:10px}
.eh-row{display:flex;flex-direction:column;gap:2px;padding:11px 14px;border-bottom:1px solid var(--bd)}.eh-tb .eh-row{padding:11px 0}
.eh-row b i{font-style:normal;color:var(--ac)}.eh-row span{color:var(--mu);font-size:14px}.eh-row em{font-style:normal;font-size:14px}
.eh-v3{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;margin-top:8px;font-size:14px}.eh-v2{grid-template-columns:repeat(2,1fr)}.eh-v3 span,.eh-v3 i{padding:7px 4px;border-bottom:1px solid var(--bd)}.eh-v3 i{font-style:normal;color:var(--mu);font-size:12px}`;
document.head.appendChild(st);
})();
