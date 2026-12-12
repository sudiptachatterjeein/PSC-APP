/* Daily-goal ring on Home, read from the quest row the habit card already shows. */
(function(){var v=document.getElementById('v');if(!v)return;
function draw(){var cta=v.querySelector(':scope>.ar-cta'),q=v.querySelector('.hab-q');if(!cta||!q||v.querySelector('.goal'))return;
var m=q.textContent.match(/(\d+)\s*\/\s*(\d+)/);if(!m)return;var n=+m[1],g=+m[2],p=Math.min(100,Math.round(n/g*100)||0);
var e=document.createElement('section');e.className='goal';
e.innerHTML='<div class="ring" style="--p:'+p+'"><b>'+p+'%</b></div><div><strong>Daily goal</strong><span>'+n+' of '+g+' done</span><span>'+(n<g?(g-n)+' to go':'Goal complete')+'</span></div>';
v.insertBefore(e,cta)}
new MutationObserver(draw).observe(v,{childList:true,subtree:true});draw()})();
