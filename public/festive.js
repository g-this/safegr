/* Festive snow + New Year greeting, dressed in this site's own look. Turns itself off from 6 Jan 2027 (Athens time). */
(function () {
  var END = Date.parse('2027-01-06T00:00:00+02:00');
  if (Date.now() >= END) return;
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var en = (document.documentElement.lang || 'el').slice(0, 2) === 'en';

  /* ---- the look of this site ---- */
  var SQUARE = true, BURST = ['#1FFF2A', '#ffffff', '#1FFF2A', '#E10F18'], EASE = 'steps(8)';
  var CSS = `
    #festive-bg, #festive-greet { position: fixed; inset: 0; z-index: 1100; cursor: pointer; }
    #festive-greet { z-index: 1102; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; }
    #festive-greet p { margin: 0; }
    #festive-bg { background: linear-gradient(rgba(11, 11, 26, .22) 1px, transparent 1px) 0 0 / 32px 32px, linear-gradient(90deg, rgba(11, 11, 26, .22) 1px, transparent 1px) 0 0 / 32px 32px, #4A2FFF; border-bottom: 3px solid #0B0B1A; }
    #festive-bg::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 16px; background: repeating-linear-gradient(90deg, #1FFF2A 0 24px, #0B0B1A 24px 32px); }
    #festive-greet { font-family: var(--mono); font-weight: 800; text-transform: uppercase; gap: 32px; }
    #festive-greet svg { width: min(44vw, 26vh, 240px); filter: drop-shadow(8px 8px 0 #0B0B1A); }
    #festive-greet .box { width: min(calc(100vw - 40px), 560px); padding: 24px 16px; text-align: center; background: #fff; border: 3px solid #0B0B1A; box-shadow: 8px 8px 0 #0B0B1A; color: #0B0B1A; }
    #festive-greet .wish { font-size: clamp(22px, 7.4vw, 44px); line-height: 1.1; letter-spacing: -.03em; }
    #festive-greet .year { margin: 12px 0 0; padding: 4px 0; font-size: min(26vw, 150px); line-height: 1; letter-spacing: -.04em; background: #1FFF2A; border: 3px solid #0B0B1A; }
    #festive-badge { color: #0B0B1A; background: #1FFF2A; border: 2px solid #0B0B1A; box-shadow: 2px 2px 0 #0B0B1A; padding: 1px 6px; font: 800 11px/1.3 var(--mono); }`;
  var HTML =
    /* the pixel shield from the logo, with a cap of snow */
    '<svg viewBox="0 -1 9 10" shape-rendering="crispEdges"><g fill="#1FFF2A"><path d="M1 0h7v1h1v4H8v1H7v1H6v1H5v1H4V8H3V7H2V6H1V5H0V1h1z"/></g><g fill="#0B0B1A"><path d="M4 2h1v3H4zM4 6h1v1H4z"/></g><path fill="#fff" d="M1-1h7v1h1v1H7v1H6V1H3v1H2V1H0V0h1z"/></svg>' +
    '<div class="box"><p class="wish">' + (en ? 'Happy New Year' : 'Καλη χρονια') + '</p><p class="year">2027</p></div>';
  /* ---- shared by argolikes.gr, asfales.gr and argolix.gr ---- */
  var seen = false;
  try { seen = !!sessionStorage.getItem('festive-2027'); } catch (e) {}

  function el(tag, css, text) {
    var n = document.createElement(tag);
    if (css) for (var k in css) n.style[k] = css[k];
    if (text) n.textContent = text;
    return n;
  }
  function anim(n, frames, opt) { if (!RM && n.animate) return n.animate(frames, opt); }

  function start() {
    if (document.getElementById('festive-snow')) return;
    document.head.appendChild(el('style', null, CSS));
    var c = el('canvas', { position: 'fixed', left: '0', top: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '40' });
    c.id = 'festive-snow'; c.setAttribute('aria-hidden', 'true');
    var x = c.getContext('2d'), w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), f = [], sp = [], raf = 0;

    function size() {
      w = innerWidth; h = innerHeight; c.width = w * dpr; c.height = h * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, Math.max(30, w / 14)));
      while (f.length < n) f.push(flake(true));
      f.length = n;
    }
    function flake(any) { return { x: Math.random() * w, y: any ? Math.random() * h : -10, r: 1 + Math.random() * 2.4, v: 0.4 + Math.random() * 0.9, p: Math.random() * 6.28 }; }
    function burst(bx, by) {
      var cols = BURST;
      for (var i = 0; i < 46; i++) {
        var a = Math.random() * 6.2832, s = 1 + Math.random() * 3.4;
        sp.push({ x: bx, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, col: cols[i % 4] });
      }
    }
    function tick() {
      x.clearRect(0, 0, w, h);
      x.shadowColor = 'rgba(11,11,26,.35)'; x.shadowBlur = 2; x.fillStyle = 'rgba(255,255,255,.9)';
      for (var i = 0; i < f.length; i++) {
        var p = f[i]; p.y += p.v; p.p += 0.012; p.x += Math.sin(p.p) * 0.35;
        if (p.y > h + 10) f[i] = flake(false);
        if (SQUARE) x.fillRect(Math.round(p.x), Math.round(p.y), p.r > 2 ? 6 : 4, p.r > 2 ? 6 : 4);
        else { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill(); }
      }
      x.shadowBlur = 0;
      for (var j = sp.length - 1; j >= 0; j--) {
        var q = sp[j]; q.x += q.vx; q.y += q.vy; q.vy += 0.04; q.vx *= 0.985; q.l -= 0.014;
        if (q.l <= 0) { sp.splice(j, 1); continue; }
        x.globalAlpha = q.l; x.fillStyle = q.col; x.fillRect(q.x, q.y, 3, 3);
      }
      x.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    }
    function run() { if (!raf) raf = requestAnimationFrame(tick); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    if (!RM) {
      document.body.appendChild(c);
      size(); run();
      addEventListener('resize', size);
      document.addEventListener('visibilitychange', function () { document.hidden ? stop() : run(); });
    }

    /* Greeting: full screen for two seconds, front page only, once per visit. Two layers, so the snow falls between them. */
    var layers = [];
    if (!seen && location.pathname === '/') {
      try { sessionStorage.setItem('festive-2027', '1'); } catch (e) {}
      layers = [el('div'), el('div')];
      layers[0].id = 'festive-bg'; layers[1].id = 'festive-greet'; layers[1].innerHTML = HTML;
      c.style.zIndex = '1101';
      var close = function () {
        if (!layers.length) return;
        var gone = layers; layers = [];
        gone.forEach(function (n) { n.animate(RM ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: RM ? 300 : 500, easing: EASE, fill: 'forwards' }); });
        setTimeout(function () { gone.forEach(function (n) { n.remove(); }); c.style.zIndex = '40'; }, 520);
      };
      layers.forEach(function (n) {
        n.setAttribute('aria-hidden', 'true'); n.onclick = close; document.body.appendChild(n);
        anim(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
      });
      setTimeout(close, 2000);
      if (!RM) [200, 700, 1200].forEach(function (t) {
        setTimeout(function () { burst(w * (0.15 + 0.7 * Math.random()), h * (0.1 + 0.25 * Math.random())); }, t);
      });
    }

    /* small animated badge next to the logo, stays until END */
    var badge = el('span', { display: 'inline-flex', alignItems: 'center', gap: '2px', margin: '0 0 0 8px', flex: '0 0 auto', whiteSpace: 'nowrap', verticalAlign: 'middle', pointerEvents: 'none' });
    badge.id = 'festive-badge'; badge.setAttribute('aria-hidden', 'true');
    var bf = el('span', { display: 'inline-block' }, '\u2744'); badge.appendChild(bf); badge.appendChild(document.createTextNode('2027'));
    anim(bf, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 5000, iterations: Infinity });
    function place() {
      var a = document.querySelector('.brand-link, a.brand, a.logo');
      if (!a) return;
      var t = a.querySelector('.brand-text') || a, nm = a.querySelector('.brand-name, .wm') || a;
      var nx = a.nextElementSibling, room = nx ? nx.getBoundingClientRect().left - nm.getBoundingClientRect().right : 999;
      /* room beside the name -> next to the logo; otherwise a small row under the name */
      var side = badge.parentNode === a ? room + badge.offsetWidth >= 90 : room >= 90;
      var host = side ? a : t;
      if (badge.parentNode !== host) { host.appendChild(badge); badge.style.margin = side ? '0 0 0 8px' : '3px 0 0'; badge.style.alignSelf = side ? '' : 'flex-start'; badge.style.justifySelf = side ? '' : 'start'; }
    }
    /* not before the page is ready: React complains if the header changes while it starts up */
    var ready = false;
    function badgeOn() { setTimeout(function () { ready = true; place(); setInterval(place, 1500); }, 700); }
    if (document.readyState === 'complete') badgeOn(); else addEventListener('load', badgeOn);

    /* frameworks that hydrate the page can drop nodes added to <body>: put them back */
    new MutationObserver(function () {
      if (ready) place();
      if (!RM && !c.isConnected) document.body.appendChild(c);
      layers.forEach(function (n) { if (!n.isConnected) document.body.appendChild(n); });
    }).observe(document.body, { childList: true });
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
