/* TNL 3D hero preview v6d (PRIVATE): desktop (>=961px) runs the one-time settle from load via CSS; this script
   only cancels the finished settle animations so the phone falls back to the plain v3 styles. Phones/tablets
   (<=960px) stay at the rest pose: the scroll-triggered settle below is disabled by the early return (v6b froze
   a peek above the fold, v6c played the motion on a sliver). Any failure leaves the rest pose. */
(function(){
  try{
    var s3=document.getElementById('s3');
    if(!s3||!window.matchMedia)return;
    // When the settle finishes, drop its animations so the phone and shadow fall back to the plain v3
    // styles (a finished fill-both animation left the blurred shadow 1-2 colour levels off v3).
    var dev=s3.querySelector('.s3-device');
    if(dev)dev.addEventListener('animationend',function(ev){
      if(ev.animationName!=='s3settle6')return;
      document.getAnimations().forEach(function(a){
        if(a.animationName==='s3settle6'||a.animationName==='s3shadowsettle6'){try{a.cancel();}catch(e){}}
      });
    });
    if(!('IntersectionObserver' in window))return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    if(!window.matchMedia('(max-width: 960px)').matches)return;
    return; /* v6d (HT): phones/tablets stay at the rest pose (no settle). Desktop >=961 runs the CSS settle. */
    s3.classList.add('s3-armed');
    var scrolled=false;
    var onScroll=function(){scrolled=true;};
    window.addEventListener('scroll',onScroll,{passive:true});
    var io=new IntersectionObserver(function(entries){
      for(var i=0;i<entries.length;i++){
        if(entries[i].isIntersecting&&entries[i].intersectionRatio>0){
          if(!scrolled&&window.scrollY<2)s3.classList.add('s3-delay');
          window.removeEventListener('scroll',onScroll);
          s3.classList.add('s3-in');
          io.disconnect();
          return;
        }
      }
    },{threshold:[0]});
    io.observe(s3.querySelector('.s3-stage')||s3);
  }catch(e){}
})();
