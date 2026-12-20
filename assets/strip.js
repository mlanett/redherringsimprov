/* Photo strip: shuffled into a new random order on every visit, with arrow
   buttons, arrow keys, and a gentle auto-advance that pauses while someone
   is looking closely or interacting. */
document.querySelectorAll('.strip-nav').forEach(function(nav){
  var strip=nav.nextElementSibling;
  var all=Array.prototype.slice.call(strip.querySelectorAll('figure'));
  /* Shuffle so neighbours differ in two ways: never two photos from the same
     show date side by side (including last-to-first, since the strip wraps
     around), and never two with the same size of group (2 people, 3 people,
     4 or more; set by data-people on each figure). Most photos are duos, so
     the group-size rule can't also hold across the wrap. */
  function date(f){var b=f.querySelector('figcaption b');return b?b.textContent:'';}
  function size(f){var n=+f.dataset.people||0;return n>=4?4:n;}
  function shuffle(a){for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1));var t=a[k];a[k]=a[j];a[j]=t;}}
  function datesOk(a){for(var k=0;k<a.length;k++){if(a.length>1&&date(a[k])===date(a[(k+1)%a.length]))return false;}return true;}
  /* Build left to right, always drawing from the group size with the most
     photos left, so the biggest group gets spread out first. */
  function build(){
    var left=all.slice(),out=[],prev=null;shuffle(left);
    while(left.length){
      var fit=left.filter(function(f){return !prev||(date(f)!==date(prev)&&size(f)!==size(prev));});
      if(!fit.length)return null;
      var n={};left.forEach(function(f){n[size(f)]=(n[size(f)]||0)+1;});
      var most=Math.max.apply(null,fit.map(function(f){return n[size(f)];}));
      var pick=fit.filter(function(f){return n[size(f)]===most;});
      prev=pick[Math.floor(Math.random()*pick.length)];
      out.push(prev);left.splice(left.indexOf(prev),1);
    }
    return datesOk(out)?out:null;
  }
  var order=null;
  for(var tries=0;tries<500&&!order;tries++)order=build();
  if(order)all=order;
  else for(tries=0;tries<2000;tries++){shuffle(all);if(datesOk(all))break;}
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
