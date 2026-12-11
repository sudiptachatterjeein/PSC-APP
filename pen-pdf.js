(()=>{
const s=document.createElement('style');
s.textContent=`@font-face{font-family:Pen;src:url(/pen-font.woff2)}#penpdf{display:none}
@media print{html,body{background:#fff!important;height:auto!important;overflow:visible!important;margin:0!important;padding:0!important}body>*:not(#penpdf){display:none!important}
#penpdf{display:block;color:#000;font:12pt/1.4 Georgia,serif}.pq{break-inside:avoid;margin:0 0 16px}.po{margin:3px 0 3px 18px}.pl{display:inline-block;width:34px;text-align:center;position:relative}.pl svg{position:absolute;left:0;top:-4px;width:34px;height:26px}.pm svg{width:24px;height:18px;margin-left:8px}.pe{font:10.5pt/1.5 Pen,cursive;color:#24406e;margin:4px 0 0 18px}.ph{text-align:center;font:15pt Pen,cursive;color:#d01c1f}}`;
document.head.appendChild(s);
const svg=(box,d,col)=>`<svg viewBox="${box}"><path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round"/></svg>`;
const ring=svg('0 0 34 26','M10 3C27 0 34 8 31 16S14 27 5 21S0 4 20 4','#1d3fbb');
const tick='<span class="pm">'+svg('0 0 24 18','M2 10Q6 11 8 16Q13 6 22 2','#117a37')+'</span>';
const cross='<span class="pm">'+svg('0 0 24 18','M5 3Q12 9 18 16M18 2Q11 9 5 16','#d01c1f')+'</span>';
window.penPdf=async()=>{
 const a=R.a,c=calc(a),n=a.neg||0;
 document.getElementById('penpdf')?.remove();
 const d=document.createElement('div');d.id='penpdf';
 d.innerHTML=`<h2 style="text-align:center">${esc(R.label)}</h2><div class="ph"><b style="font-size:26pt;border:2px solid;border-radius:50%;padding:4px 28px">${c.sc} / ${c.n}</b><p>Correct ${c.r} · Wrong ${c.w} · Not attempted ${c.s}</p></div>`+a.ids.map((id,k)=>{
  const q=DB[id];if(!q)return'';const m=a.ch[k],skip=m==null||m<0;
  return `<div class="pq"><div style="white-space:pre-line"><b>${k+1}.</b> ${esc(q.q).replace(/\[(.+?)\]/g,'<u>$1</u>')}<span style="float:right;font:bold 13pt Pen,cursive;color:${m===q.a?'#117a37':'#d01c1f'}">${skip?'skipped':m===q.a?'+1':n?'-'+n:'0'}</span></div>`+
  q.o.map((o,i)=>`<div class="po"><span class="pl">(${'ABCD'[i]})${m===i?ring:''}</span> ${esc(o)}${i===q.a?tick:m===i?cross:''}</div>`).join('')+
  (q.explanation?`<div class="pe">${esc(exClean(q.explanation))}</div>`:'')+'</div>'}).join('');
 document.body.appendChild(d);
 try{await document.fonts.load('12pt Pen')}catch(e){}
 print();
};
})();
