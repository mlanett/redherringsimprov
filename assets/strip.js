/* Photo strip: shuffled into a new random order on every visit, with arrow
   buttons, arrow keys, and a gentle auto-advance that pauses while someone
   is looking closely or interacting. */
document.querySelectorAll('.strip-nav').forEach(function(nav){
  var strip=nav.nextElementSibling;
  var all=Array.prototype.slice.call(strip.querySelectorAll('figure'));
  /* Shuffle, but never put two photos from the same show date side by side
     (including last-to-first, since the strip wraps around). */
  function date(f){var b=f.querySelector('figcaption b');return b?b.textContent:'';}
  function shuffle(a){for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1));var t=a[k];a[k]=a[j];a[j]=t;}}
  function ok(a){for(var k=0;k<a.length;k++){if(a.length>1&&date(a[k])===date(a[(k+1)%a.length]))return false;}return true;}
  for(var tries=0;tries<2000;tries++){shuffle(all);if(ok(all))break;}
  all.forEach(function(f){strip.appendChild(f);});
  var figs=strip.querySelectorAll('figure');
  if(!figs.length)return;
  function index(){var x=strip.scrollLeft,best=0;figs.forEach(function(f,i){if(f.offsetLeft-strip.offsetLeft<=x+4)best=i;});return best;}
  function show(i){var f=figs[i];strip.scrollTo({left:f.offsetLeft-strip.offsetLeft,behavior:'smooth'});}
  function atEnd(){return strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-4;}
  function go(d){
    if(d>0&&atEnd()){show(0);return;}
    var i=index()+d;
    if(i<0){strip.scrollTo({left:strip.scrollWidth,behavior:'smooth'});return;}
    show(Math.min(i,figs.length-1));
  }
  var pausedUntil=0,hover=false,focus=false,visible=true;
  function hold(ms){pausedUntil=Date.now()+ms;}
  nav.addEventListener('click',function(e){var b=e.target.closest('button');if(b){go(+b.dataset.dir);hold(10000);}});
  strip.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){go(1);e.preventDefault();}if(e.key==='ArrowLeft'){go(-1);e.preventDefault();}});
  strip.addEventListener('mouseenter',function(){hover=true;});
  strip.addEventListener('mouseleave',function(){hover=false;});
  strip.addEventListener('focusin',function(){focus=true;});
  strip.addEventListener('focusout',function(){focus=false;});
  ['pointerdown','touchstart','wheel'].forEach(function(t){strip.addEventListener(t,function(){hold(10000);},{passive:true});});
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){visible=es[0].isIntersecting;}).observe(strip);}
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  setInterval(function(){
    if(hover||focus||!visible||document.hidden||Date.now()<pausedUntil)return;
    go(1);
  },4000);
});
