/* Catalyst Arena UI v225 — new Home + Subject/Topic screens (same actions & data as before).
   Load order: after catalyst-redesign.js, before habit-engine.js / focus-arena.js (they add the XP/quest/focus cards above Home). */
(function(){
'use strict';
if(typeof VIEWS==='undefined'||typeof GR==='undefined')return;
const E=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cnt=g=>{try{return gCount(g)}catch{return 0}},N=x=>(+x||0).toLocaleString('en-IN');
const done=id=>!!((S.topicTargets&&S.topicTargets[id]&&S.topicTargets[id].completed)||(S.completedTopics||[]).includes(id));
const groups=()=>GR.filter(g=>cnt(g.id)>0);
const tile=g=>'<button class="ar-tile" data-a="grp" data-g="'+E(g.id)+'"><i>'+E(g.icon||'📚')+'</i><b>'+E(nm(g.name))+'</b><small>'+N(cnt(g.id))+' questions</small></button>';
VIEWS.home=function(){
  const res=typeof resumable==='function'?resumable():null,wrong=Object.values(S.wrong||{}).filter(w=>w&&w.n).length,sv=typeof saved==='function'?saved().length:0,acc=S.answered?Math.round((S.correct||0)/S.answered*100):0;
  const gs=groups().slice(0,6);
  return '<section class="ar-cta">'+(res
    ?'<button class="ar-go" data-a="resume"><small>CONTINUE</small><b>'+E(res.label||'Previous quiz')+'</b><span>'+res.ch.filter(x=>x>=0).length+' of '+res.ids.length+' answered</span><i>›</i></button>'
    :'<button class="ar-go" data-a="quick"><small>READY</small><b>Start 10 questions</b><span>Quick round · about 5 minutes</span><i>›</i></button>')+
  '<div class="ar-row"><button data-a="mock100"><b>Mock</b><small>100 Qs</small></button><button data-a="go" data-v="review"><b>Revise</b><small>'+wrong+' mistakes</small></button><button data-a="saved"><b>Saved</b><small>'+sv+'</small></button><button data-a="go" data-v="me"><b>Stats</b><small>'+acc+'% acc</small></button></div></section>'+
  '<div class="ar-h"><h3>Subjects</h3><button class="ar-link" data-a="go" data-v="practice">See all</button></div><div class="ar-grid">'+gs.map(tile).join('')+'</div>';
};
VIEWS.practice=function(){
  if(!P.g)return '<div class="ar-h"><h3>Choose a subject</h3></div><button class="ar-go ar-mix" data-a="open" data-g="all" data-t="all"><small>EVERYTHING</small><b>Full mixed practice</b><span>'+N(DB.length)+' questions</span><i>›</i></button><div class="ar-grid">'+groups().map(tile).join('')+'</div>';
  const g=GR.find(x=>x.id===P.g)||{},q=nz(P.q||''),cs=CATS.filter(c=>c.g===P.g&&CNT[c.id]&&(!q||nz(c.name).includes(q)));
  return '<div class="ar-h"><button class="ar-link" data-a="grp" data-g="">‹ Subjects</button><span class="ar-n">'+cs.length+' topics</span></div><h2 class="ar-t">'+E(nm(g.name||'Topics'))+'</h2><input id="sq" class="ar-search" placeholder="Search topics" value="'+E(P.q||'')+'" autocomplete="off">'+
  '<button class="ar-go ar-mix" data-a="open" data-g="'+E(P.g)+'" data-t="all"><small>MIXED</small><b>All topics</b><span>'+N(cnt(P.g))+' questions</span><i>›</i></button>'+
  '<div class="ar-list">'+cs.map(c=>'<button data-a="open" data-g="'+E(P.g)+'" data-t="'+E(c.id)+'"><em class="'+(done(c.id)?'d':'')+'">'+(done(c.id)?'✓':'')+'</em><span><b>'+E(nm(c.name))+'</b><small>'+(done(c.id)?'Completed · again':'Practice')+'</small></span><strong>'+N(CNT[c.id])+'</strong></button>').join('')+'</div>'+(cs.length?'':'<p class="mu" style="text-align:center">No matching topics.</p>');
};
try{render()}catch(e){console.warn('arena-ui',e)}
})();
