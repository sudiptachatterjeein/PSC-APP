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
 const ready=loadPdfLibrary().catch(e=>{console.warn('PDF generator unavailable:',e);return null});
 function safeFileName(value){return String(value||'Quiz Result').normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,55)||'Quiz-Result'}
 function plain(value){return String(value==null?'':value).replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim()}
 window.penPdf=async()=>{
  if(typeof R==='undefined'||!R||!R.a||!Array.isArray(R.a.ids))throw Error('Quiz result is not available. Please reopen the result screen.');
  const JsPDF=await ready||await loadPdfLibrary();
  const a=R.a,c=calc(a),doc=new JsPDF({orientation:'portrait',unit:'mm',format:'a4'});
  const pageW=doc.internal.pageSize.getWidth(),pageH=doc.internal.pageSize.getHeight(),left=15,right=15,width=pageW-left-right;
  let y=16;
  const pageBreak=need=>{if(y+need>pageH-16){doc.addPage();y=16}};
  const text=(value,x,opts={})=>{const size=opts.size||9;doc.setFont('helvetica',opts.bold?'bold':'normal');doc.setFontSize(size);const lines=doc.splitTextToSize(plain(value),opts.maxWidth||width);doc.text(lines,x,y);y+=lines.length*(size*.42)+1;};
  doc.setFont('helvetica','bold');doc.setFontSize(17);doc.text('QUIZ RESULT',pageW/2,y,{align:'center'});y+=8;
  doc.setFont('helvetica','bold');doc.setFontSize(12);doc.text(plain(R.label||'Practice Test'),pageW/2,y,{align:'center',maxWidth:width});y+=7;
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
   doc.setFont('helvetica','bold');doc.setFontSize(10);
   const qLines=doc.splitTextToSize((k+1)+'. '+plain(q.q),width-25);
   doc.text(qLines,left,y);doc.setFontSize(8);doc.text(skipped?'SKIPPED':correct?'CORRECT':'WRONG',pageW-right,y,{align:'right'});y+=qLines.length*4.5+2;
   (q.o||[]).forEach((option,i)=>{
    const prefix=String.fromCharCode(65+i)+') ';
    const marker=i===q.a?'  [CORRECT ANSWER]':i===chosen?'  [YOUR ANSWER]':'';
    const lines=doc.splitTextToSize(prefix+plain(option)+marker,width-8);
    pageBreak(lines.length*4+1);
    doc.setFont('helvetica',i===q.a||i===chosen?'bold':'normal');doc.setFontSize(8.5);
    doc.text(lines,left+4,y);y+=lines.length*4+0.7;
   });
   if(q.explanation){pageBreak(10);doc.setFont('helvetica','italic');doc.setFontSize(8);const lines=doc.splitTextToSize('Explanation: '+plain(exClean(q.explanation)),width-8);doc.text(lines,left+4,y);y+=lines.length*3.8+1}
   y+=4;pageBreak(3);doc.setDrawColor(225);doc.line(left,y,pageW-right,y);y+=4;
  });
  const pages=doc.getNumberOfPages();
  for(let n=1;n<=pages;n++){doc.setPage(n);doc.setFont('helvetica','normal');doc.setFontSize(8);doc.setTextColor(110);doc.text('PSC Quiz Arena · '+n+' / '+pages,pageW/2,pageH-8,{align:'center'});}
  doc.save(safeFileName(R.label)+'-Result.pdf');
 };
 ready.then(lib=>{if(!lib)console.warn('Automatic PDF download will retry when requested.')});
})();