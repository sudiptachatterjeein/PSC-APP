/* Catalyst Coin & Learning Hub v1 — additive UI; preserves existing IDs and reward logic. */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof S === 'undefined' || typeof DB === 'undefined') return;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num = v => (Number(v) || 0).toLocaleString('en-IN');
  const day = t => { const d=new Date(Number(t)||0); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); };
  const logs = () => Array.isArray(S.coinLog) ? S.coinLog : [];
  const answers = () => Array.isArray(S.answerLog) ? S.answerLog : [];
  const qmap = () => { const m=new Map(); DB.forEach((q,i)=>m.set(String(q.id==null?i:q.id),{q,i})); return m; };
  function coinStats() {
    let today=0,week=0,spent=0; const now=Date.now(), qm=qmap();
    logs().forEach(x=>{const d=Number(x.delta??x.amount)||0;if(d>0){if(day(x.t)===day(now))today+=d;if((Number(x.t)||0)>=now-7*864e5)week+=d}else spent+=Math.abs(d)});
    return {today,week,spent};
  }
  function subjectStats() {
    const qm=qmap(), map=new Map(), due=new Map();
    answers().forEach(a=>{const f=qm.get(String(a.questionId));if(!f)return;const c=(CATS||[]).find(x=>x.id===f.q.c),g=c&&c.g||'other';let z=map.get(g);if(!z)map.set(g,z={attempts:0,correct:0,wrong:0,unique:new Set()});z.attempts++;z.unique.add(String(a.questionId));if(a.correct)z.correct++;else z.wrong++});
    Object.entries(S.wrong||{}).forEach(([k,w])=>{if(!w||!w.n||Number(w.dueAt)>Date.now())return;const q=DB[Number(k)];if(!q)return;const c=(CATS||[]).find(x=>x.id===q.c),g=c&&c.g||'other';due.set(g,(due.get(g)||0)+1)});
    return {map,due};
  }
  function groups() {
    const a=subjectStats();
    return (GR||[]).map(g=>{const qs=DB.filter(q=>{const c=(CATS||[]).find(x=>x.id===q.c);return (c&&c.g||'other')===g.id}).length,z=a.map.get(g.id)||{attempts:0,correct:0,wrong:0,unique:new Set()};return {id:g.id,name:g.name,total:qs,attempts:z.attempts,correct:z.correct,wrong:z.wrong,unique:z.unique.size,accuracy:z.attempts?Math.round(z.correct/z.attempts*100):0,due:a.due.get(g.id)||0}}).filter(x=>x.total>0).sort((a,b)=>a.name.localeCompare(b.name));
  }
  function topics(group) {
    const qm=qmap(), m=new Map();
    (CATS||[]).filter(c=>(c.g||'other')===group).forEach(c=>m.set(c.id,{name:c.name,total:0,attempts:0,correct:0,wrong:0}));
    DB.forEach(q=>{const c=m.get(q.c);if(c)c.total++});
    answers().forEach(a=>{const f=qm.get(String(a.questionId));if(!f)return;const z=m.get(f.q.c);if(!z)return;z.attempts++;if(a.correct)z.correct++;else z.wrong++});
    return [...m.values()].map(x=>({...x,accuracy:x.attempts?Math.round(x.correct/x.attempts*100):0})).sort((a,b)=>(a.attempts?0:1)-(b.attempts?0:1)||a.accuracy-b.accuracy||a.name.localeCompare(b.name));
  }
  function close() { document.getElementById('clh-overlay')?.remove(); }
  function modal(title, html) {
    close();const el=document.createElement('div');el.id='clh-overlay';el.className='clh-overlay';
    el.innerHTML='<section class="clh-modal" role="dialog" aria-modal="true"><header><div><small>CATALYST LEARNING</small><h2>'+esc(title)+'</h2></div><button data-clh-close aria-label="Close">×</button></header><div class="clh-body">'+html+'</div></section>';
    el.addEventListener('click',e=>{if(e.target===el||e.target.closest('[data-clh-close]'))close()});document.body.appendChild(el);
  }
  function wallet() {
    const t=coinStats(), rows=logs().slice().sort((a,b)=>(Number(b.t)||0)-(Number(a.t)||0)).slice(0,40);
    const ledger=rows.map(x=>{const d=Number(x.delta??x.amount)||0;return '<div class="clh-ledger"><span><b>'+esc(x.kind||'Coin activity')+'</b><small>'+new Date(Number(x.t)||Date.now()).toLocaleString('en-IN')+'</small></span><strong class="'+(d<0?'minus':'plus')+'">'+(d>0?'+':'')+num(d)+' 🪙</strong></div>'}).join('')||'<p class="clh-muted">Your transaction history will appear after your first rewarded answer.</p>';
    modal('Coin wallet','<div class="clh-wallet"><small>AVAILABLE COINS</small><b>🪙 '+num(S.coins)+'</b><div class="clh-stats"><span><b>+'+num(t.today)+'</b><small>Today</small></span><span><b>+'+num(t.week)+'</b><small>7 days</small></span><span><b>'+num(t.spent)+'</b><small>Spent</small></span></div></div><h3>Recent transactions</h3>'+ledger);
  }
  function subjectList() {
    const html=groups().map(x=>'<button class="clh-subject" data-clh-group="'+esc(x.id)+'"><span><b>'+esc(x.name)+'</b><small>'+num(x.total)+' questions · '+num(x.unique)+' unique attempted · '+num(x.due)+' reviews due</small><i><em style="width:'+x.accuracy+'%"></em></i></span><strong>'+(x.attempts?x.accuracy+'%':'—')+'<small>'+num(x.attempts)+' attempts</small></strong></button>').join('');
    modal('Subject review','<p class="clh-muted">Live analysis from saved MCQ history. Accuracy uses recorded attempts; topics with too little data are not labelled weak.</p>'+(html||'<p class="clh-muted">Subject data is still loading.</p>'));
  }
  function subjectDetail(id) {
    const x=groups().find(g=>g.id===id);if(!x)return subjectList();
    const list=topics(id).map(t=>'<div class="clh-topic"><span><b>'+esc(t.name)+'</b><small>'+num(t.total)+' in bank · '+num(t.attempts)+' attempts · '+num(t.correct)+' correct · '+num(t.wrong)+' wrong</small></span><strong>'+(t.attempts?t.accuracy+'%':'—')+'</strong></div>').join('');
    const state=x.attempts<5?'Building data':x.accuracy<60?'Needs attention':x.accuracy<80?'Improving':'Strong';
    modal('Subject details','<button class="clh-back" data-clh="subjects">← All subjects</button><div class="clh-detail"><b>'+esc(x.name)+'</b><span>'+state+'</span></div><div class="clh-metrics"><span><b>'+num(x.total)+'</b><small>Question bank</small></span><span><b>'+num(x.attempts)+'</b><small>Attempts</small></span><span><b>'+x.accuracy+'%</b><small>Accuracy</small></span><span><b>'+num(x.due)+'</b><small>Due reviews</small></span></div><h3>Topic-by-topic report</h3>'+list);
  }
  const css=[
  '.clh-card{margin:12px 0;padding:15px;border:1px solid var(--bd);border-radius:18px;background:var(--card);color:var(--tx)}',
  '.clh-top{display:flex;justify-content:space-between;gap:10px}.clh-kicker{font-size:10px;letter-spacing:.15em;font-weight:800;color:var(--ac)}.clh-top h3{font-size:17px;margin:5px 0}.clh-top p,.clh-muted{font-size:11px;color:var(--mu);margin:0}',
  '.clh-coin,.clh-wallet{padding:10px;border-radius:13px;background:var(--coin);color:var(--coint)}.clh-coin{text-align:center;min-width:82px}.clh-coin b,.clh-wallet>b{display:block;font-size:21px}.clh-coin small,.clh-wallet>small{font-size:9px;font-weight:800}',
  '.clh-stats,.clh-metrics{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:12px 0}.clh-stats span,.clh-metrics span{padding:9px;border-radius:10px;background:var(--soft)}.clh-stats b,.clh-metrics b{display:block;font-size:16px}.clh-stats small,.clh-metrics small{display:block;font-size:9px;color:var(--mu)}',
  '.clh-progress>div{display:flex;justify-content:space-between;font-size:10px}.clh-progress i,.clh-subject i{display:block;height:6px;margin-top:5px;background:var(--bd);border-radius:9px;overflow:hidden}.clh-progress em,.clh-subject em{display:block;height:100%;background:var(--ac)}',
  '.clh-rules{display:grid;gap:5px;margin:11px 0;color:var(--mu);font-size:10px}.clh-actions{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:6px}.clh-actions button,.clh-back{min-height:37px;padding:7px;border:1px solid var(--bd);border-radius:10px;background:var(--bg);color:var(--tx);font:inherit;font-size:10px;font-weight:750;text-align:center}.clh-actions .clh-primary{background:var(--ac);color:var(--acx,#fff);border-color:var(--ac)}.clh-note{display:block;margin-top:8px;color:var(--mu);font-size:9px}',
  '.clh-overlay{position:fixed;inset:0;z-index:100050;background:#080b14b8;display:flex;align-items:flex-end;justify-content:center;padding:10px}.clh-modal{width:min(100%,640px);max-height:90dvh;overflow:hidden;border:1px solid var(--bd);border-radius:20px;background:var(--bg);color:var(--tx);display:flex;flex-direction:column}.clh-modal header{display:flex;justify-content:space-between;align-items:center;padding:13px 15px;border-bottom:1px solid var(--bd)}.clh-modal header small{font-size:9px;color:var(--mu)}.clh-modal header h2{font-size:17px;margin:2px 0}.clh-modal header button{width:34px;height:34px;border-radius:50%;border:1px solid var(--bd);background:var(--card);color:var(--tx);font-size:22px}.clh-body{overflow:auto;padding:13px 15px 20px}.clh-subject,.clh-topic,.clh-ledger{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px;margin:6px 0;border:1px solid var(--bd);border-radius:12px;background:var(--card);color:var(--tx)}.clh-subject{width:100%;text-align:left;font:inherit}.clh-subject>span,.clh-topic>span,.clh-ledger>span{flex:1;min-width:0}.clh-subject b,.clh-topic b,.clh-ledger b{display:block;font-size:12px}.clh-subject small,.clh-topic small,.clh-ledger small{display:block;color:var(--mu);font-size:9px;margin-top:3px}.clh-subject>strong{text-align:right;font-size:12px}.clh-subject>strong small{font-weight:500}.clh-topic strong,.clh-ledger strong{font-size:12px;white-space:nowrap}.clh-ledger{margin:0;border:0;border-bottom:1px solid var(--bd);border-radius:0;background:transparent}.clh-ledger .plus{color:#15803d}.clh-ledger .minus{color:#dc2626}.clh-back{width:auto;margin-bottom:9px}.clh-detail{display:flex;justify-content:space-between;padding:12px;border-radius:12px;background:var(--card)}.clh-detail span{font-size:10px;color:var(--ac)}.clh-modal h3{font-size:13px;margin:14px 0 7px}',
  '@media(max-width:430px){.clh-actions{grid-template-columns:1fr 1fr}.clh-actions .clh-primary{grid-column:1/-1}.clh-metrics{grid-template-columns:repeat(2,1fr)}.clh-card{padding:12px}}'
  ].join('');
  const style=document.createElement('style');style.textContent=css;document.head.appendChild(style);
  function panel() {
    const t=coinStats(),n=answers().filter(a=>day(a.t)===day(Date.now())).length,goal=Math.max(10,Math.min(300,Number(S.dailyGoal)||50)),p=Math.min(100,Math.round(n/goal*100));
    return '<section class="clh-card"><div class="clh-top"><div><span class="clh-kicker">COIN CENTRE</span><h3>Practice. Improve. Earn.</h3><p>Every new MCQ is a chance to grow your score and coin balance.</p></div><div class="clh-coin">🪙<b>'+num(S.coins)+'</b><small>YOUR BALANCE</small></div></div><div class="clh-stats"><span><b>+'+num(t.today)+'</b><small>Coins today</small></span><span><b>+'+num(t.week)+'</b><small>Last 7 days</small></span><span><b>'+num(n)+'</b><small>MCQs today</small></span></div><div class="clh-progress"><div><b>Daily practice</b><span>'+num(n)+' / '+num(goal)+'</span></div><i><em style="width:'+p+'%"></em></i></div><div class="clh-rules"><span>✓ +20 coins for a first-time correct answer</span><span>★ Extra bonus for a perfect first-pass quiz</span><span>↻ Retry mistakes to strengthen mastery</span></div><div class="clh-actions"><button class="clh-primary" data-a="quick">Complete MCQs →</button><button data-clh="wallet">Coin history</button><button data-clh="subjects">Subject review</button></div><small class="clh-note">Repeat attempts help learning; duplicate question rewards are not issued.</small></section>';
  }
  const oldHome=VIEWS.home;VIEWS.home=function(){return panel()+oldHome.apply(this,arguments)};
  document.addEventListener('click',e=>{
    const g=e.target.closest('[data-clh-group]'),b=e.target.closest('[data-clh]');
    if(g){subjectDetail(g.dataset.clhGroup);return}
    if(!b)return;
    if(b.dataset.clh==='wallet')wallet();
    else if(b.dataset.clh==='subjects')subjectList();
  });
  if(typeof window.record==='function'){
    const oldRecord=window.record;
    window.record=function(){
      const before=Number(S.coins)||0,result=oldRecord.apply(this,arguments),earned=(Number(S.coins)||0)-before;
      if(result!==false&&arguments[2]!=='exam'&&earned>0)setTimeout(()=>typeof toast==='function'&&toast('Correct answer · +'+num(earned)+' coins. Keep going!'),0);
      return result;
    };
  }
  if(typeof window.finish==='function'){
    const oldFinish=window.finish;
    window.finish=function(){
      const before=Number(S.coins)||0,result=oldFinish.apply(this,arguments),earned=(Number(S.coins)||0)-before;
      if(earned>0)setTimeout(()=>typeof toast==='function'&&toast('Quiz complete · +'+num(earned)+' coins earned!'),80);
      return result;
    };
  }
})();