/* Catalyst v2 interface layer — preserves the existing quiz engine and local progress schema. */
(function(){
  'use strict';
  if(typeof VIEWS==='undefined' || typeof window.render!=='function') return;
  const safe=(v)=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const count=(g)=>{try{return gCount(g)}catch(_){return 0}};
  const done=(id)=>!!((S.topicTargets&&S.topicTargets[id]&&S.topicTargets[id].completed)||(S.completedTopics||[]).includes(id));
  const groups=()=>GR.filter(g=>count(g.id)>0);
  VIEWS.home=function catalystHome(){
    const n=typeof todayN==='function'?todayN():0, goal=Math.max(1,+S.dailyGoal||50);
    const accuracy=S.answered?Math.round((S.correct||0)/S.answered*100):0;
    const progress=Math.min(100,Math.round(n/goal*100));
    const resume=typeof resumable==='function'?resumable():null;
    const gs=groups();
    const featured=gs.filter(g=>/current affairs|general studies|english|mathematics|science/i.test(g.name||'')).slice(0,4);
    const tiles=(featured.length?featured:gs.slice(0,4)).map(g=>'<button class="cat-subject" data-a="grp" data-g="'+safe(g.id)+'"><span class="cat-subject-icon">'+safe(g.icon||'📚')+'</span><span class="cat-subject-copy"><b>'+safe(nm(g.name))+'</b><small>'+count(g.id).toLocaleString('en-IN')+' questions</small></span><span class="cat-arrow">›</span></button>').join('');
    return '<section class="cat-welcome"><div class="cat-brandline"><span class="cat-mark">C</span><span>CATALYST <small>PSC LEARNING ARENA</small></span><span class="cat-live"><i></i> READY</span></div><p class="cat-eyebrow">YOUR DAILY PREPARATION</p><h2>Small steps.<br><em>Big results.</em></h2><p class="cat-subtitle">Build your WBPSC readiness, one question at a time.</p><div class="cat-hero-actions"><button data-a="quick">Start 10 questions <b>→</b></button><button data-a="go" data-v="practice">Explore subjects</button></div><div class="cat-orbit" aria-hidden="true">✦</div></section>'+
    (resume?'<button class="cat-resume" data-a="resume"><span class="cat-resume-icon">▶</span><span><b>Continue your session</b><small>'+safe(resume.label||'Previous quiz')+' · '+resume.ch.filter(x=>x>=0).length+'/'+resume.ids.length+' answered</small></span><strong>RESUME →</strong></button>':'')+
    '<section class="cat-daily"><div class="cat-section-head"><div><p class="cat-eyebrow">STAY CONSISTENT</p><h3>Today’s progress</h3></div><span class="cat-progress-number">'+n+'/'+goal+'</span></div><div class="cat-progress-track"><i style="width:'+progress+'%"></i></div><div class="cat-daily-foot"><span>'+progress+'% of your daily goal</span><span>'+Math.max(0,goal-n)+' to go</span></div><div class="cat-metrics"><div><b>'+S.answered.toLocaleString('en-IN')+'</b><small>Answered</small></div><div><b>'+accuracy+'%</b><small>Accuracy</small></div><div><b>'+S.streak+'</b><small>Day streak</small></div></div></section>'+
    '<section class="cat-section"><div class="cat-section-head"><div><p class="cat-eyebrow">PICK UP WHERE YOU WANT</p><h3>Study categories</h3></div><button class="cat-text-btn" data-a="go" data-v="practice">View all →</button></div><div class="cat-subject-grid">'+tiles+'</div></section>'+
    '<section class="cat-tools"><div class="cat-section-head"><div><p class="cat-eyebrow">TRAIN SMARTER</p><h3>Quick access</h3></div></div><div class="cat-tool-grid"><button data-a="mock100"><span>◷</span><b>Mock exam</b><small>100 questions</small></button><button data-a="go" data-v="review"><span>↻</span><b>Smart revision</b><small>Fix weak areas</small></button><button data-a="saved"><span>☆</span><b>Bookmarks</b><small>'+((typeof saved==='function'?saved().length:0))+' saved</small></button><button data-a="go" data-v="me"><span>▥</span><b>My progress</b><small>Scores & analytics</small></button></div></section>'+
    '<section class="cat-footer-note"><span>✦</span><div><b>Consistency beats intensity.</b><small>Your answers and progress are saved on this device automatically.</small></div></section>';
  };
  VIEWS.practice=function catalystPractice(){
    const gs=groups();
    if(!P.g){
      const all=DB.length;
      return '<section class="cat-page-intro"><p class="cat-eyebrow">LEARNING LIBRARY</p><h2>Choose a subject</h2><p>Pick a subject to explore its topics and question sets.</p></section><button class="cat-all-mix" data-a="open" data-g="all" data-t="all"><span>✦</span><span><b>Full mixed practice</b><small>'+Math.max(0,all).toLocaleString('en-IN')+' questions across subjects</small></span><strong>→</strong></button><div class="cat-group-list">'+gs.map(g=>'<button class="cat-group-row" data-a="grp" data-g="'+safe(g.id)+'"><span class="cat-group-icon">'+safe(g.icon||'📚')+'</span><span><b>'+safe(nm(g.name))+'</b><small>'+count(g.id).toLocaleString('en-IN')+' questions</small></span><strong>›</strong></button>').join('')+'</div>';
    }
    const g=GR.find(x=>x.id===P.g)||{};
    const q=nz(P.q||'');
    const cs=CATS.filter(c=>c.g===P.g&&CNT[c.id]&&(!q||nz(c.name).includes(q)));
    return '<section class="cat-page-intro"><button class="cat-back" data-a="grp" data-g="">← All subjects</button><p class="cat-eyebrow">SUBJECT WORKSPACE</p><h2>'+safe(nm(g.name||'Topics'))+'</h2><p>Select a chapter, then choose practice, mock test or reading mode.</p></section><div class="cat-topic-tools"><input id="sq" placeholder="Search chapters" value="'+safe(P.q||'')+'" autocomplete="off"><span>'+cs.length+' topics</span></div><button class="cat-topic-row cat-topic-all" data-a="open" data-g="'+safe(P.g)+'" data-t="all"><span class="cat-topic-check">✦</span><span><b>All topics</b><small>Mixed practice from this subject</small></span><strong>'+count(P.g)+' →</strong></button><div class="cat-topic-list">'+cs.map(c=>'<button class="cat-topic-row" data-a="open" data-g="'+safe(P.g)+'" data-t="'+safe(c.id)+'"><span class="cat-topic-check '+(done(c.id)?'is-done':'')+'">'+(done(c.id)?'✓':'○')+'</span><span><b>'+safe(nm(c.name))+'</b><small>'+(done(c.id)?'Completed · practise again':'Chapter practice')+'</small></span><strong>'+CNT[c.id]+' →</strong></button>').join('')+'</div>'+(cs.length?'':'<p class="cat-empty">No matching topics found.</p>');
  };
  document.documentElement.classList.add('catalyst-v2');
  window.addEventListener('error',function(e){if(e&&e.message)console.error('Catalyst interface error:',e.message)});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{try{render()}catch(e){console.error(e)}});
  else {try{render()}catch(e){console.error(e)}}
})();