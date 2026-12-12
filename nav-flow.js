/* Catalyst Nav & Speed v224
   - Back flow: quiz -> topic list -> home -> (double back) exit  (patched in index.html: ACT.exit + popstate)
   - Speed: coalesces save() (it JSON-stringifies the whole progress object on every answer) and memoises weak(). */
(function(){
'use strict';
if(typeof save!=='function')return;
const _save=save;let t=0,dirty=false;
function flush(){if(!dirty)return;dirty=false;clearTimeout(t);try{_save()}catch(e){console.warn('save',e)}}
window.save=function(){dirty=true;clearTimeout(t);t=setTimeout(flush,500)};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
addEventListener('pagehide',flush);addEventListener('beforeunload',flush);
if(typeof weak==='function'){
  const _w=weak;let k='',v=[];
  window.weak=function(){const L=S.answerLog||[],key=DB.length+':'+L.length+':'+((L[L.length-1]||{}).t||0);if(key!==k){v=_w.apply(this,arguments);k=key}return v.slice()};
}
})();
