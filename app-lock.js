/* App-like behaviour: no text selection, copy, long-press menu or zoom. Inputs keep working. */
(function(){
var F='input,textarea,[contenteditable="true"]';
function field(e){var t=e.target;t=t&&t.nodeType===3?t.parentNode:t;return !!(t&&t.closest&&t.closest(F))}
var s=document.createElement('style');
s.textContent='*{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}'+F+'{-webkit-user-select:text;user-select:text}img{-webkit-user-drag:none}html,body{touch-action:pan-x pan-y;overscroll-behavior:none}';
document.head.appendChild(s);
['contextmenu','copy','cut','dragstart','selectstart'].forEach(function(n){document.addEventListener(n,function(e){if(!field(e))e.preventDefault()},true)});
['gesturestart','gesturechange','dblclick'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
document.addEventListener('touchmove',function(e){if(e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('wheel',function(e){if(e.ctrlKey)e.preventDefault()},{passive:false});
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&['+','-','=','0'].indexOf(e.key)>-1)e.preventDefault()});
})();
