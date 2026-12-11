(()=>{
 let pdfLibPromise=null;
 function loadPdfLibrary(){
  if(window.jspdf&&window.jspdf.jsPDF)return Promise.resolve(window.jspdf.jsPDF);
  if(pdfLibPromise)return pdfLibPromise;
  pdfLibPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js';
   script.async=true;
   script.onload=()=>window.jspdf&&window.jspdf.jsPDF?resolve(window.jspdf.jsPDF):reject(Error('PDF library did not initialize'));
   script.onerror=()=>reject(Error('Could not load the PDF generator. Check your internet connection.'));
   document.head.appendChild(script);
  });
  return pdfLibPromise;
 }
 function safeFileName(value){return String(value||'Quiz Result').normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'Quiz-Result'}
 function plain(value){return String(value==null?'':value).replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\\s+/g,' ').trim()}
 function drawPdfText(value,x,opts={}){
  const raw=plain(value),size=opts.size||9,bold=!!opts.bold,maxWidth=opts.maxWidth||width;
  doc.setFont('helvetica',bold?'bold':'normal');doc.setFontSize(size);
  if(!/[\\u0980-\\u09FF]/.test(raw)){const lines=doc.splitTextToSize(raw,maxWidth);doc.text(lines,x,y);return lines.length;}
  // jsPDF's built-in fonts lack Bengali glyphs and script shaping.
  // Render Bengali-containing lines with the browser's Hind Siliguri font.
  const px=size*96/72,maxPx=maxWidth*96/25.4,lineHeight=px*1.38;
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  ctx.font=(bold?'700 ':'400 ')+px+'px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  const lines=[];let line='';
  for(const word of raw.split(/\\s+/)){
   const candidate=line?line+' '+word:word;
   if(ctx.measureText(candidate).width<=maxPx){line=candidate;continue;}
   if(line)lines.push(line);
   line='';
   if(ctx.measureText(word).width<=maxPx){line=word;continue;}
   let part='';
   for(const ch of word){if(part&&ctx.measureText(part+ch).width>maxPx){lines.push(part);part=ch;}else part+=ch;}
   line=part;
  }
  if(line||!lines.length)lines.push(line);
  canvas.width=Math.ceil(maxPx);canvas.height=Math.ceil(lines.length*lineHeight+px*.55);
  const paint=canvas.getContext('2d');
  paint.font=(bold?'700 ':'400 ')+px+'px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  paint.fillStyle='#111';paint.textBaseline='alphabetic';
  lines.forEach((part,i)=>paint.fillText(part,0,px+i*lineHeight,maxPx));
  const height=canvas.height*25.4/96;
  doc.addImage(canvas.toDataURL('image/png'),'PNG',x,y-px*.22*25.4/96,maxWidth,height);
  return lines.length;
 }
 window.penPdf=async()=>{
  if(typeof R==='undefined'||!R||!R.a||!Array.isArray(R.a.ids))throw Error('Quiz result is not available. Please reopen the result screen.');
  const JsPDF=await loadPdfLibrary();
  try{if(document.fonts&&document.fonts.load)await document.fonts.load('12px "Hind Siliguri"');}catch(e){console.warn('Bengali font load fallback:',e)}
  const a=R.a,c=calc(a),doc=new JsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  const pageW=doc.internal.pageSize.getWidth(),pageH=doc.internal.pageSize.getHeight(),left=15,right=15,width=pageW-left-right;
  let y=16;
  const pageBreak=need=>{if(y+need>pageH-16){doc.addPage();y=16}};
  const text=(value,x,opts={})=>{const size=opts.size||9;doc.setFont('helvetica',opts.bold?'bold':'normal');doc.setFontSize(size);const lines=doc.splitTextToSize(plain(value),opts.maxWidth||width);doc.text(lines,x,y);y+=lines.length*(size*.42)+1;};
  doc.setFont('helvetica','bold');doc.setFontSize(17);doc.text('QUIZ RESULT',pageW/2,y,{align:'center'});y+=8;
  drawPdfText(R.label||'Practice Test',left,{size:12,bold:true,maxWidth:width});y+=7;
  doc.setDrawColor(180);doc.line(left,y,pageW-right,y);y+=7;
  doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text('Score: '+(a.mode==='exam'?c.sc:c.r)+' / '+c.n,left,y);y+=6;
  doc.setFont('helvetica','normal');doc.setFontSize(9);
  doc.text('Correct: '+c.r+'     Wrong: '+c.w+'     Skipped: '+c.s+'     Accuracy: '+(c.n?Math.round(c.r/c.n*100):0)+'%',left,y);y+=5;
  doc.text('Time taken: '+(Math.floor((a.sec||0)/60)+' min '+((a.sec||0)%60)+' sec')+'     Mode: '+(a.mode==='exam'?'Mock test':'Practice'),left,y);y+=8;
  doc.setDrawColor(210);doc.line(left,y,pageW-right,y);y+=6;
  a.ids.forEach((id,k)=>{
   const q=DB[id];if(!q)return;
   const chosen=a.ch&&a.ch[k]!=null?+a.ch[k]:-1,correct=chosen===q.a,skipped=chosen<0;
   pageBreak(25);
   const qLineCount=drawPdfText((k+1)+'. '+plain(q.q),left,{size:10,bold:true,maxWidth:width-25});
   doc.setFont('helvetica','normal');doc.setFontSize(8);doc.text(skipped?'SKIPPED':correct?'CORRECT':'WRONG',pageW-right,y,{align:'right'});y+=qLineCount*4.5+2;
   (q.o||[]).forEach((option,i)=>{
    const prefix=String.fromCharCode(65+i)+') ';
    const marker=i===q.a?'  [CORRECT ANSWER]':i===chosen?'  [YOUR ANSWER]':'';
    const lineCount=drawPdfText(prefix+plain(option)+marker,left+4,{size:8.5,bold:i===q.a||i===chosen,maxWidth:width-8});
    pageBreak(lineCount*4+1);
    y+=lineCount*4+0.7;
   });
   if(q.explanation){const lineCount=drawPdfText('Explanation: '+plain(exClean(q.explanation)),left+4,{size:8,maxWidth:width-8});pageBreak(lineCount*3.8+2);y+=lineCount*3.8+1}
   y+=4;pageBreak(3);doc.setDrawColor(225);doc.line(left,y,pageW-right,y);y+=4;
  });
  const pages=doc.getNumberOfPages();
  for(let n=1;n<=pages;n++){doc.setPage(n);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(110);doc.text('PSC Quiz Arena · '+n+' / '+pages,pageW/2,pageH-8,{align:'center'});}
  doc.save(safeFileName(R.label)+'-Result.pdf');
 };
})();