(function () {
  var d = document, html = d.documentElement, cl = html.classList;
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = new URLSearchParams(location.search), still = q.get('still');
  var $ = function (s, r) { return (r || d).querySelector(s); };

  // menu
  var mb = $('.nav__menu'), menu = $('#menu');
  mb.addEventListener('click', function () { var o = mb.getAttribute('aria-expanded') === 'true'; mb.setAttribute('aria-expanded', String(!o)); menu.hidden = o; });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) { mb.setAttribute('aria-expanded', 'false'); menu.hidden = true; } });

  // contact form: opens the visitor's email app, nothing is sent from the page
  $('#contactForm').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, g = function (n) { return (f.elements[n].value || '').trim(); };
    var body = 'Business name: ' + g('business') + '\nWhat we do: ' + g('trade') + '\nPhone or Instagram: ' + g('reach') + '\nBiggest problem right now: ' + g('problem');
    location.href = 'mailto:truenorthlocal993@gmail.com?subject=' + encodeURIComponent('True North Local inquiry') + '&body=' + encodeURIComponent(body);
  });

  if (still) { initStage(); return; }
  if (typeof gsap === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  var lenis = null;
  if (!rm && typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a) return; var id = a.getAttribute('href');
      var t = id === '#top' ? 0 : $(id); if (t === null) return; e.preventDefault(); lenis.scrollTo(t, { offset: id === '#top' ? 0 : -72 });
    });
  }

  // one-time masked heading reveal
  if (!rm) d.querySelectorAll('.reveal').forEach(function (h) {
    var parts = []; h.childNodes.forEach(function (n) { parts.push(n); });
    h.textContent = '';
    var lines = [];
    if (h.hasAttribute('data-one')) { var ro = d.createElement('span'); ro.className = 'rl'; var io = d.createElement('span'); io.className = 'ri'; parts.forEach(function (n) { io.appendChild(n); }); ro.appendChild(io); h.appendChild(ro); lines.push(io); parts = []; }
    parts.forEach(function (n) {
      if (n.nodeType === 3 && !n.textContent.trim()) return;
      var rl = d.createElement('span'); rl.className = 'rl'; var ri = d.createElement('span'); ri.className = 'ri';
      ri.appendChild(n); rl.appendChild(ri); h.appendChild(rl); lines.push(ri);
    });
    gsap.from(lines, { yPercent: 110, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
  });

  // how it works: the line draws on scroll
  var steps = $('#stepsWrap');
  if (steps && !rm) {
    var line = d.createElement('span'); line.className = 'steps__line'; steps.appendChild(line);
    gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: steps, start: 'top 75%', end: 'bottom 55%', scrub: true } });
  }

  if (cl.contains('m3d')) {
    var go = function () { initStage(); };
    if (d.readyState === 'complete') setTimeout(go, 0); else addEventListener('load', function () { setTimeout(go, 0); });
  }

  function initStage() {
    var img = new Image(); img.src = 'img/halden-photo.webp';
    Promise.all([
      import('/js/stack.js'),
      img.decode(),
      d.fonts.load('600 100px Sora'), d.fonts.load('500 20px Inter'), d.fonts.load('400 20px Inter')
    ]).then(function (r) {
      var canvas = $('#stage'); canvas.style.transition = 'none';
      if (still) { var pr = still === 'layers' ? [1000, 1250] : [1200, 900]; canvas.width = pr[0]; canvas.height = pr[1]; }
      var stack = r[0].createStack({
        tags: [$('.hero .sample-tag'), $('.sample-tag--top')], canvas: canvas, heroSlot: $('#heroSlot'), layersSlot: $('#layersSlot'), layersSection: $('#layers'),
        labels: $('#layerLabels'), labelCol: $('.layers__left'), titleEl: $('#layers-title'), svg: $('#connectors'),
        photo: img, still: still
      });
      cl.add('gl');
      if (still) { stack.render(); cl.add('still-ready'); return; }
      var req = function () { stack.request(); };
      if (lenis) lenis.on('scroll', req);
      addEventListener('scroll', req, { passive: true });
      addEventListener('resize', function () { stack.resize(); });
      var o = { v: 0 };
      gsap.to(o, { v: 1, duration: 1.8, ease: 'power2.out', delay: 0.1, onUpdate: function () { stack.setSettle(o.v); } });
      window.__stack = stack;
    }).catch(function (err) {
      console.warn('3D off, showing stills', err); cl.remove('m3d'); cl.remove('gl');
    });
  }
})();
