/* TNL scroll-turn (v8, PREVIEW ONLY). Three modes, picked from the viewport (Human Touch audit, Dec 8):
   desk = >=961 px wide and >=700 px tall: the hero pins, the phone turns sideways (90 deg) and zooms until the example fills the screen.
   mob  = tablets 700-960 px wide, portrait, >=700 px tall: same turn, only the phone block pins.
   zoom = portrait phones (<700 px wide, >=600 px tall, block fits the screen): no turn. The phone pins and zooms in on its own screen
          (1.0 to 1.25), its slight 3D angle easing to flat. Scrolling back reverses it.
   anything else (landscape phones, short screens) and reduced motion / no JS / any error = the plain static section.
   Engine: JS wraps the hero in a scroll track (sticky pin), measures, and writes the eased path as @keyframes (s3-tf-*); css/hero3d.css attaches
   them to the page scroll with animation-timeline: scroll(root) (transform/opacity only, no scroll listener). Without that support a passive
   rAF handler applies the same numbers. To reuse on another site change SEL and OPT (see scroll-turn-kit/README.md). */
(function(){
  'use strict';
  var SEL={root:'#s3',hero:'section.hero',visual:'.hero-visual',stage:'.s3-stage',device:'.s3-device',screen:'.ph',
    port:'.s3-port',land:'.s3-land',cap:'.s3-cap',copy:'.hero-copy',nav:'header.top',fixed:'.chat,.float-cta'};
  var OPT={stops:40,      // keyframe stops along the scroll (every 2.5%)
    centerBy:.55,         // phone centre reaches the screen centre by this progress (turn modes)
    swapAt:.925,          // portrait -> landscape screen hand-over (must match s3-op-port/-land in the CSS)
    hold:.8,              // turn modes: the turn finishes at this share of the pinned stretch, the rest holds the landscape pose
    holdZoom:.85,         // zoom mode: same idea
    tiltY:-5,tiltX:2,     // rest-pose depth angle (deg), flattens to 0
    wobble:-9,            // extra mid-turn yaw (deg, peaks half way); turn modes only
    zoomMax:1.25,         // zoom mode: biggest scale (1.0 = none); limited further by the screen
    nudgeBy:.06,           // turn modes: first share of the scroll in which the phone drops clear of the disclosure strip under the nav
    minH:700,             // desk / mob need at least this viewport height
    zoomMinH:600,         // zoom (portrait phone) needs at least this viewport height
    zoomMaxW:700,         // portrait screens narrower than this use zoom, wider ones use the turn
    chatFade:[.7,.9],     // turn modes: chat/Contact buttons fade out between these shares of the pin
    chatFadeZoom:[.05,.35],// zoom mode (the phone grows over the bottom-right corner early)
    chatBack:160,         // px of scroll over which the buttons fade back in after the pin lets go
    trimMax:60,           // most empty space (px) pulled out after the pin lets go
    breakpoint:961};      // >= : pin the whole hero; below: pin only the device block
  try{
    var root=document.documentElement;
    var s3=document.querySelector(SEL.root);
    if(!s3||!window.matchMedia)return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var hero=s3.closest(SEL.hero),visual=s3.closest(SEL.visual),stage=s3.querySelector(SEL.stage),
        device=s3.querySelector(SEL.device),ph=s3.querySelector(SEL.screen),port=s3.querySelector(SEL.port),
        land=s3.querySelector(SEL.land),cap=s3.querySelector(SEL.cap),copy=hero&&hero.querySelector(SEL.copy);
    if(!hero||!visual||!stage||!ph)return;
    var desk=window.matchMedia('(min-width: '+OPT.breakpoint+'px)');
    var cssTimeline=!!(window.CSS&&CSS.supports&&CSS.supports('animation-timeline: scroll()'));
    var track=null,spacer=null,note=null,foot=null,mode=null,G=null,kf=null,pinStart=0,pinLen=1,pinRel=0,ticking=false;
    var MODES=['desk','mob','zoom'];

    function navH(){var h=document.querySelector(SEL.nav);return h?h.getBoundingClientRect().height:68;}
    // which mode (if any) this viewport gets. Landscape phones and short screens return null = static rest pose.
    function pick(){
      var w=root.clientWidth,h=window.innerHeight,m=null;
      if(desk.matches)m=h>=OPT.minH?'desk':null;
      else if(h>w)m=w>=OPT.zoomMaxW?(h>=OPT.minH?'mob':null):(h>=OPT.zoomMinH?'zoom':null);
      if(!m)return null;
      var sticky=(m==='desk')?hero:visual;                       // a pinned phone block must fit under the nav, or its bottom (and the caption) would be cut off
      if(m!=='desk'&&sticky.offsetHeight>h-(navH()+(m==='zoom'?10:0))+1)return null;
      return m;
    }
    function clearStyle(el,props){if(!el)return;for(var i=0;i<props.length;i++)el.style.removeProperty(props[i]);}
    var PROPS=['transform','opacity','filter','visibility','animation','--s3-sh','--s3-ring','--s3-rs','--s3-re','--s3-lh','--s3-lwid'];
    function unwrap(){
      if(track){while(track.firstChild){var c=track.firstChild;if(c===spacer){track.removeChild(c);continue;}track.parentNode.insertBefore(c,track);}
        track.parentNode.removeChild(track);}
      track=null;spacer=null;
      if(note&&note.parentNode)note.parentNode.removeChild(note);note=null;
      if(foot&&foot.parentNode)foot.parentNode.removeChild(foot);foot=null;
    }
    // undo everything: back to the plain static section (also used when a resize/rotation makes the viewport ineligible)
    function off(){
      unwrap();mode=null;G=null;
      for(var i=0;i<MODES.length;i++)root.classList.remove('s3-'+MODES[i]);
      root.classList.remove('s3v7');
      if(kf){kf.remove();kf=null;}
      root.style.removeProperty('--s3-rs');root.style.removeProperty('--s3-re');root.style.removeProperty('--s3-ce');root.style.removeProperty('--s3-spacer');
      [stage,device,land,port,cap,copy].forEach(function(e){clearStyle(e,PROPS);});
      var fx=document.querySelectorAll(SEL.fixed);for(var j=0;j<fx.length;j++){fx[j].style.removeProperty('opacity');fx[j].style.removeProperty('visibility');}
    }
    function build(m){
      if(track&&mode===m)return;
      unwrap();
      track=document.createElement('div');track.className='s3-track';
      var node=(m==='desk')?hero:visual;
      node.parentNode.insertBefore(track,node);track.appendChild(node);
      if(m!=='desk'){spacer=document.createElement('div');spacer.className='s3-spacer';spacer.setAttribute('aria-hidden','true');track.appendChild(spacer);}
      if(m!=='zoom'&&cap){      // the caption is covered by the turning phone, so the same line is repeated pinned in the strip under the nav
        note=document.createElement('p');note.className='s3-pin-note';note.setAttribute('aria-hidden','true');note.textContent=cap.textContent;
        node.insertBefore(note,node.firstChild);
      }
      if(cap){foot=document.createElement('p');foot.className='s3-pin-foot';foot.setAttribute('aria-hidden','true');foot.textContent=cap.textContent;document.body.appendChild(foot);}   // v9 QC A: fixed handoff pill, shown only while the pinned note is covered
      for(var i=0;i<MODES.length;i++)root.classList.toggle('s3-'+MODES[i],MODES[i]===m);
      mode=m;
    }
    function fixedRects(){var out=[],all=document.querySelectorAll(SEL.fixed);
      for(var i=0;i<all.length;i++){var c=getComputedStyle(all[i]);if(c.position==='fixed'&&c.display!=='none'){var r=all[i].getBoundingClientRect();if(r.width>0)out.push(r);}}return out;}
    function sm(u){u=u<0?0:u>1?1:u;return u*u*(3-2*u);}           // smoothstep: slow start, slow landing
    function fmt(n){return (Math.round(n*100)/100).toString();}
    function neutral(els,fn){   // measure with every animation/transform of els switched off, then restore
      var saved=els.map(function(e){return e?[e.style.getPropertyValue('animation'),e.style.transform]:null;});
      els.forEach(function(e){if(e){e.style.setProperty('animation','none','important');e.style.transform='none';}});
      var out=fn();
      els.forEach(function(e,i){if(!e)return;e.style.transform=saved[i][1];if(saved[i][0])e.style.setProperty('animation',saved[i][0]);else e.style.removeProperty('animation');});
      return out;
    }

    // ---- geometry (scroll independent) ----
    function measure(m){
      build(m);
      root.classList.add('s3v7');
      trimAfter();
      var nh=navH(),z=parseFloat(getComputedStyle(stage).zoom)||1;
      var Wi=ph.clientWidth,Hi=ph.clientHeight;
      if(land){land.style.setProperty('--s3-lh',Hi+'px');land.style.setProperty('--s3-lwid',Wi+'px');}
      var sticky=mode==='desk'?hero:visual,sr=sticky.getBoundingClientRect();
      var rects=neutral([stage,device,cap],function(){return [stage.getBoundingClientRect(),cap?cap.getBoundingClientRect():null];});
      var r=rects[0],cr=rects[1];
      var vw=root.clientWidth,vh=window.innerHeight;
      var cx=r.left+r.width/2, cyP=nh+(r.top+r.height/2-sr.top);     // centre when the sticky block is pinned
      var W=stage.offsetWidth,H=stage.offsetHeight;
      G={z:z,pw:W*z,ph:H*z,cx:cx,cyP:cyP,vw:vw,nh:nh,Wi:Wi,Hi:Hi,vh:vh,mode:mode};
      if(mode==='zoom'){
        var capB=cr?nh+10+(cr.bottom-sr.top):cyP+G.ph/2;   // +10: zoom sticky top is nav + 10 (P3-1)            // bottom of the caption when pinned (it travels with the phone)
        var room=vh-12-capB;
        G.scEnd=Math.max(1,Math.min(OPT.zoomMax,1+room/G.ph,(vw-24)/G.pw));
        track.style.marginBottom=Math.ceil((G.scEnd-1)*G.ph+12)+'px';   // v9 HT P1-1: keep the next section off the caption that rides down with the growing phone
        return;
      }
      var d=mode==='desk';
      var mrg=d?Math.max(32,vw*.04):12,top=nh+28,bottom=vh-(d?48:14);   // top = nav + 28: the strip above holds the pinned disclosure line
      var fr=fixedRects();
      for(var i=0;i<fr.length;i++){if(!d&&fr[i].top>vh*.6)bottom=Math.min(bottom,fr[i].top-12);}
      if(bottom<top+120)bottom=top+120;
      G.m=mrg;G.top=top;G.bottom=bottom;G.Ax=vw/2;G.Ay=(top+bottom)/2;
      G.scEnd=Math.min((vw-2*mrg)/(H*z),(bottom-top)/(W*z));
      G.nudge=Math.max(0,Math.min(60,top-(cyP-G.ph/2)));          // tablets: rest top is flush under the nav, drop it clear of the strip
    }
    // trim the empty band that sits between the end pose and the next section after the pin lets go (Human Touch P3-3):
    // pull the track's bottom edge up by (hero's own bottom padding - 24 px), never more than the next section's top padding on desktop
    function trimAfter(){
      var padB=parseFloat(getComputedStyle(hero).paddingBottom)||0,t=padB-24;
      if(mode==='desk'){var nx=track.nextElementSibling;t=Math.min(t,(nx?parseFloat(getComputedStyle(nx).paddingTop)||0:0)-24,OPT.trimMax);}
      else t=Math.min(t,OPT.trimMax);
      track.style.marginBottom=(t>0?-Math.round(t):0)+'px';
    }
    function fitLand(angDeg){ // largest scale at which the upright landscape layer sits inside the turned phone screen
      var t=-angDeg*Math.PI/180,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));
      var hx=(G.Hi/2)*c+(G.Wi/2)*s,hy=(G.Hi/2)*s+(G.Wi/2)*c;
      return Math.min(1,(G.Wi/2)/hx,(G.Hi/2)/hy);
    }
    // ---- the paths: one function per mode, used for the keyframes and for the rAF fallback ----
    function turnState(p){
      var e=sm(p),ang=90*e,u=sm(p/OPT.centerBy);
      var px=G.cx+(G.Ax-G.cx)*u,py=G.cyP+(G.Ay-G.cyP)*u+G.nudge*sm(p/OPT.nudgeBy)*(1-u);
      var t=ang*Math.PI/180,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));
      var ux=G.pw*c+G.ph*s,uy=G.pw*s+G.ph*c;
      var smax=Math.min((px-G.m)*2/ux,(G.vw-G.m-px)*2/ux,(py-G.top)*2/uy,(G.bottom-py)*2/uy);
      var sc=p>=1?G.scEnd:1+(Math.min(1+e*(G.scEnd-1),smax)-1)*sm(p/.12); // constraint eases in over the first 12% (no jump)
      if(G.mono){var fi=p*OPT.stops,i0=Math.floor(fi),i1=Math.min(OPT.stops,i0+1);sc=G.mono[i0]+(G.mono[i1]-G.mono[i0])*(fi-i0);}
      return {
        stage:'translate3d('+fmt((px-G.cx)/G.z)+'px,'+fmt((py-G.cyP)/G.z)+'px,0) rotate('+fmt(ang)+'deg) scale('+(Math.round(sc*10000)/10000)+')',
        device:'rotateY('+fmt(OPT.tiltY*(1-p)+OPT.wobble*Math.sin(Math.PI*p))+'deg) rotateX('+fmt(OPT.tiltX*(1-p))+'deg)',
        land:'translate(-50%,-50%) rotate('+fmt(-ang)+'deg) scale('+(Math.round(fitLand(ang)*1000)/1000)+')'};
    }
    function monoScale(){G.mono=null;if(G.mode==='zoom')return;var n=OPT.stops,S=[],i,m;   // v9 HT P1-2: the scale never shrinks then grows
      for(i=0;i<=n;i++){m=turnState(i/n).stage.match(/scale\(([\d.]+)\)/);S.push(parseFloat(m[1]));}
      S[0]=1;for(i=n-1;i>=1;i--)S[i]=Math.max(1,Math.min(S[i],S[i+1]));
      // v10 HT P3: a long flat stretch in the monotonic curve (1280: 1.022 from p .1 to .35) ends in a lurch. Replace it, from p 0 to one stop past
      // the flat, by a cubic that starts at scale 1 with slope 0 and arrives with the slope of the curve after the flat (never above the fit curve).
      var flat=0.0015,fa=-1,fb=-1,t=1;
      while(t<n){if(S[t+1]-S[t]<flat){var a=t,b=t+1;while(b<n&&S[b+1]-S[b]<flat)b++;if(a>=1&&b-a>=8&&(fb<0||b-a>fb-fa)){fa=a;fb=b;}t=b+1;}else t++;}
      if(fb>0&&fb<n){var e1=fb+1,L=e1,m1=Math.max(0,e1<n?S[e1+1]-S[e1]:S[e1]-S[e1-1]),d=(S[e1]-S[0])/L;
        if(d>0&&m1>3*d)m1=3*d;
        var P2=S[e1]-m1*L/3;
        for(i=1;i<e1;i++){var u=i/L,v=1-u,c=v*v*v*S[0]+3*v*v*u*S[0]+3*v*u*u*P2+u*u*u*S[e1];S[i]=Math.max(S[0],Math.min(S[i],c));}
        for(i=1;i<=n;i++)S[i]=Math.max(S[i],S[i-1]);}
      G.mono=S;}
    function zoomState(p){   // no turn: grow from the top edge, drift to the middle, tilt flattens, the caption rides under the phone
      var e=sm(p),sc=1+(G.scEnd-1)*e,tx=(G.vw/2-G.cx)*e/G.z,ty=(sc-1)*G.ph/2/G.z;
      return {
        stage:'translate3d('+fmt(tx)+'px,'+fmt(ty)+'px,0) scale('+(Math.round(sc*10000)/10000)+')',
        device:'rotateY('+fmt(OPT.tiltY*(1-e))+'deg) rotateX('+fmt(OPT.tiltX*(1-e))+'deg)',
        cap:'translate3d('+fmt(tx)+'px,'+fmt((sc-1)*G.ph/G.z)+'px,0)'};
    }
    function state(p){return G.mode==='zoom'?zoomState(p):turnState(p);}
    function writeKeyframes(){
      var a='',b='',c='',n=OPT.stops,third=G.mode==='zoom'?'s3-tf-cap':'s3-tf-land';
      for(var i=0;i<=n;i++){var p=i/n,st=state(p),pc=(Math.round(p*10000)/100)+'%';
        a+=pc+'{transform:'+st.stage+'}';b+=pc+'{transform:'+st.device+'}';c+=pc+'{transform:'+(st.cap||st.land)+'}';}
      if(!kf){kf=document.createElement('style');kf.id='s3-keyframes';document.head.appendChild(kf);}
      // chat/Contact buttons: fade out during the pin, hidden (not clickable, not focusable) until the pin lets go, then fade back in for good.
      // Written in px of scroll so the shape does not depend on the pin length (QC blocker 1: the old keyframes held opacity 0 for the rest of the page).
      var cf=G.mode==='zoom'?OPT.chatFadeZoom:OPT.chatFade,t0=pinStart,t1=pinRel+OPT.chatBack,ya=t0+cf[0]*pinLen,yb=t0+cf[1]*pinLen;
      var f=function(y){return (Math.round((y-t0)/(t1-t0)*10000)/100)+'%';};
      var chat='@keyframes s3-op-chat{0%,'+f(ya)+'{opacity:1;visibility:visible}'+f(yb)+'{opacity:0;visibility:visible}'+f(yb+1)+','+f(pinRel)+'{opacity:0;visibility:hidden}'+f(pinRel+1)+'{opacity:0;visibility:visible}100%{opacity:1;visibility:visible}}';
      kf.textContent='@keyframes s3-tf-stage{'+a+'}@keyframes s3-tf-device{'+b+'}@keyframes '+third+'{'+c+'}'+chat;
    }
    function pinGeometry(){
      var nh=navH(),tr=track.getBoundingClientRect(),sh=(mode==='desk'?hero:visual).getBoundingClientRect().height;
      var hold=mode==='zoom'?OPT.holdZoom:OPT.hold;
      pinStart=tr.top+scrollY-nh;pinLen=Math.max(1,(tr.height-sh)*hold);
      pinRel=pinStart+(tr.height-sh);                            // scroll position where the sticky block lets go
      root.style.setProperty('--s3-rs',pinStart.toFixed(1)+'px');root.style.setProperty('--s3-re',(pinStart+pinLen).toFixed(1)+'px');
      root.style.setProperty('--s3-ce',(pinRel+OPT.chatBack).toFixed(1)+'px');   // the chat/Contact buttons' own, longer range (they must come back)
      // the stage can carry CSS zoom (.84 at 961-1279 px): lengths inside a zoomed box resolve x zoom, so give that subtree zoom-corrected px
      var z=G?G.z:1;
      stage.style.setProperty('--s3-rs',(pinStart/z).toFixed(1)+'px');
      stage.style.setProperty('--s3-re',((pinStart+pinLen)/z).toFixed(1)+'px');
    }
    // ---- rAF fallback (only when scroll-driven animations are missing): same numbers, inline ----
    function setOp(el,v){if(el)el.style.opacity=v;}
    function apply(p){
      var st=state(p),z=G.mode==='zoom',desk_=G.mode==='desk';
      stage.style.transform=st.stage;if(device)device.style.transform=st.device;
      var chat;
      if(z){
        if(cap){cap.style.transform=st.cap;cap.style.opacity='1';cap.style.visibility='visible';}
        stage.style.setProperty('--s3-ring',Math.min(1,p/.4).toFixed(3));
      }else{
        var big=p>=OPT.swapAt-.0005;
        if(land)land.style.transform=st.land;
        setOp(port,big?0:1);setOp(land,big?1:0);
        var fo=1-sm(p/.3);
        if(copy){copy.style.filter='opacity('+fo.toFixed(3)+')';copy.style.visibility=p>=.3?'hidden':'visible';}
        if(cap){var capO=desk_?(p<.06?1-p/.06:0):(p<.06?1-p/.06:(G.mode==='mob'?(p<.90?0:1):(p<.86?0:sm((p-.86)/.14))));cap.style.opacity=capO.toFixed(3);cap.style.visibility=(capO<.01)?'hidden':'visible';}
        if(note)note.style.opacity=(Math.max(0,Math.min(1,(p-.06)/.04))*(desk_?1:(p<.90?1:0))).toFixed(3);   // v10 QC: mob note leaves as the caption returns
        stage.style.setProperty('--s3-sh',(1-p).toFixed(3));
        stage.style.setProperty('--s3-ring',Math.min(1,p/.4).toFixed(3));
      }
      var y=scrollY,cf=z?OPT.chatFadeZoom:OPT.chatFade,ya=pinStart+cf[0]*pinLen,yb=pinStart+cf[1]*pinLen;
      var ch=y<=ya?1:y<yb?(yb-y)/(yb-ya):y<pinRel?0:Math.min(1,(y-pinRel)/OPT.chatBack);
      var fx=document.querySelectorAll(SEL.fixed);for(var i=0;i<fx.length;i++){fx[i].style.opacity=ch.toFixed(3);fx[i].style.visibility=(ch<.01)?'hidden':'visible';}
    }
    // v9 QC A: the next section paints over the bottom disclosure on tall desktops and at 1024. A fixed pill takes over only while the pinned note is covered.
    function shown(e){
      if(!e)return false;var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<=(scrollY<pinStart+pinLen*.12?.15:.5))return false;   // start crossfade: a half-faded line still counts, so the pill does not blink
      var rg=document.createRange();rg.selectNodeContents(e);var b=rg.getBoundingClientRect();if(b.width<=0)return false;
      var vt=Math.max(b.top,navH()),vb=Math.min(b.bottom,window.innerHeight);   // v10.1: a line half cut by the nav still counts as showing (else the pill doubles it)
      if(vb-vt<Math.min(10,b.height*.5)||b.bottom>window.innerHeight)return false;
      var pe=e.style.pointerEvents;e.style.pointerEvents='auto';var t=document.elementFromPoint((b.left+b.right)/2,(vt+vb)/2);e.style.pointerEvents=pe;
      return !!(t&&(t===e||e.contains(t)));
    }
    function handoff(){
      if(!foot)return;
      var sr=stage.getBoundingClientRect(),vh=window.innerHeight,vis=Math.max(0,Math.min(sr.bottom,vh)-Math.max(sr.top,navH()));
      // v10 HT P1-1: the pill belongs to the sample. Its resting spot is 14 px above the viewport bottom; once the visible bottom edge of the
      // sample (device bottom, or the next section's top edge where that paints over the device) rises past it, the pill rides up 10 px under that edge,
      // and it is hidden once its top would go above the nav.
      var dr=device.getBoundingClientRect(),nx=track;while(nx&&!nx.nextElementSibling&&nx!==hero)nx=nx.parentElement;   // mob: the track sits inside the hero wrapper, so climb to the hero to find the next section
      nx=nx?nx.nextElementSibling:null;var nb=nx?nx.getBoundingClientRect().top:1e9;
      var edge=Math.min(dr.bottom,nb),navB=navH();
      // v10.1 HT tail: at the very end of the pin the strip between the nav and the next section is narrower than the 28 px pill. Shrink the pill
      // (2 px padding, 11 px type = 17 px) only while that strip is too small for the normal pill but still fits the compact one, so the disclosure stays up
      // until the sample is basically gone. The pill still never goes above the nav or over the next section.
      foot.style.removeProperty('padding');foot.style.removeProperty('font-size');foot.style.removeProperty('line-height');   // measure the normal pill first
      var compact=nb-navB<foot.offsetHeight+4&&nb-navB>=19.5;   // compact pill 17 px + 2 px under the nav + 0.5 px above the next section
      if(compact){foot.style.padding='2px 10px';foot.style.fontSize='11px';foot.style.lineHeight='1.2';}
      var pillH=foot.offsetHeight,rest=vh-14-pillH,top=Math.min(rest,edge+10,nb-12-pillH);   // and at least 12 px above the next section
      // v10.1 HT: at the end of the pin the pill's spot rises past the nav while a strip of the sample is still on screen. If the strip between the nav and the next
      // section still fits the pill, keep it just under the nav instead of hiding it; the pill never goes above the nav and never over the next section.
      var mgn=compact?2:4;   // compact tail pill: 1 px under the nav, 1 px above the next section
      var fits=nb-navB>=pillH+mgn;
      if(top<navB&&fits)top=navB+2;
      foot.style.top=top.toFixed(1)+'px';
      vis=Math.max(0,Math.min(edge,vh)-Math.max(sr.top,navB));   // visible part of the sample itself
      var on=vis>0&&scrollY>=pinStart+pinLen*.12&&!shown(note)&&!shown(cap)&&top>=navB&&top+pillH<=nb-(compact?1:2);   // never during the start crossfade (first 12% of the pin)
      var o=on?1:0;   // stays fully visible while any of the sample is on screen; the .25s opacity transition in the CSS softens the switch
      var clear=top>=navB&&top+pillH<=nb-(compact?1:2);
      foot.style.transitionProperty=clear?'opacity':'none';   // transition:none cancels a fade already running, so the pill cannot linger over the nav
      foot.style.transitionDuration=(o||!clear||shown(note)||shown(cap))?'0s':'.25s';   // v10.1 QC: appear instantly, fade out over .25 s; v10.1 HT: hide instantly if the pill would touch the nav or the next section
      foot.style.opacity=o.toFixed(2);
    }
    var hticking=false;
    function onScrollAny(){if(hticking)return;hticking=true;requestAnimationFrame(function(){hticking=false;handoff();});}
    function progress(){ticking=false;if(!track)return;var p=(scrollY-pinStart)/pinLen;p=p<0?0:p>1?1:p;apply(p);}
    function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(progress);}}
    function all(){
      var m=pick();
      if(!m){off();return;}
      measure(m);if(G.mode==='zoom'&&G.scEnd<1.12){off();return;}   // v9 HT P2-1: a zoom under 1.12x reads as a nudge, stay static (360-class)
      monoScale();pinGeometry();
      if(cssTimeline)writeKeyframes();else progress();
      handoff();
    }
    all();
    if(!cssTimeline)window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('scroll',onScrollAny,{passive:true});
    var rt=null,lastW=root.clientWidth,lastH=window.innerHeight;
    window.addEventListener('resize',function(){var dw=root.clientWidth!==lastW,dh=Math.abs(window.innerHeight-lastH);
      if(!dw&&((mode&&dh<=140)||(!mode&&scrollY>60))){handoff();return;}   // v10 HT P1-3 / v10.1 QC: height-only change up to 140 px while armed (iPhone toolbar) keeps the armed mode, and a static page scrolled down does not arm; but the fixed pill is re-placed for the new viewport height (v10.1: the iPhone toolbar coming back mid-pin left the caption below the fold and the pill off-screen)
      lastW=root.clientWidth;lastH=window.innerHeight;clearTimeout(rt);rt=setTimeout(all,120);});
    window.addEventListener('orientationchange',function(){clearTimeout(rt);rt=setTimeout(all,250);});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(all);
    window.addEventListener('load',all);
  }catch(e){}
})();
