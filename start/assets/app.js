(function(){
var K='bd30_done_v1',done=[];
try{done=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(done))}catch(e){}}
function render(){
  document.querySelectorAll('[data-count]').forEach(function(el){el.textContent=done.length});
  document.querySelectorAll('[data-bar]').forEach(function(el){el.style.width=(done.length/30*100)+'%'});
  document.querySelectorAll('.daycard[data-day]').forEach(function(el){el.classList.toggle('is-done',done.indexOf(+el.dataset.day)>-1)});
  document.querySelectorAll('[data-done]').forEach(function(el){el.checked=done.indexOf(+el.dataset.done)>-1});
  var next=1;while(done.indexOf(next)>-1&&next<30)next++;
  document.querySelectorAll('[data-continue]').forEach(function(el){
    if(done.length){el.href='/start/day-'+next;el.textContent=(done.length>=30?'Review Day 30':'Continue: Day '+next)}});
}
document.addEventListener('change',function(e){var t=e.target;if(!t.dataset||!t.dataset.done)return;var d=+t.dataset.done,i=done.indexOf(d);
  if(t.checked&&i<0)done.push(d);if(!t.checked&&i>-1)done.splice(i,1);done.sort(function(a,b){return a-b});save();render()});
document.addEventListener('click',function(e){var y=e.target.closest&&e.target.closest('.yt');if(!y||y.querySelector('iframe'))return;
  var f=document.createElement('iframe');
  f.src='https://www.youtube-nocookie.com/embed/'+y.dataset.id+'?autoplay=1&rel=0&playsinline=1&modestbranding=1';
  f.title=y.dataset.title;f.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';f.allowFullscreen=true;f.loading='lazy';
  f.referrerPolicy='strict-origin-when-cross-origin';
  y.innerHTML='';y.appendChild(f)});
render();
})();
