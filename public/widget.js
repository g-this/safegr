/* asfales.gr embeddable widget. Usage:
   <div data-asfales-widget data-tab="water" data-nomos="Αργολίδας" data-limit="5"></div>
   <script src="https://asfales.gr/widget.js" async></script>
   data-tab: product | health | water | cyber   data-nomos: optional (water, product)   data-limit: 1-10   data-theme: light | dark */
(function () {
  var BASE = 'https://asfales.gr';
  var TABS = { product: 1, health: 1, water: 1, cyber: 1 };
  var CSS = ':host{display:block}.w{font:14px/1.45 system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;border:1px solid #D5DEE8;border-radius:12px;padding:12px;background:#fff;color:#0F2942}' +
    '.w.dark{background:#0F2942;color:#fff;border-color:#2b4a6b}.h{font-weight:700;margin:0 0 8px}ul{list-style:none;margin:0;padding:0}' +
    'li{padding:8px 0;border-top:1px solid #E5ECF3}li:first-child{border-top:0}.w.dark li{border-color:#2b4a6b}' +
    'a{color:inherit;text-decoration:none}a.t:hover{text-decoration:underline}.m{font-size:12px;opacity:.7}' +
    '.s{display:inline-block;font-size:11px;font-weight:700;padding:1px 7px;border-radius:99px;color:#fff;margin-right:6px}' +
    '.f{margin:8px 0 0;font-size:12px;opacity:.8}.e{opacity:.7}';
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function safe(u) { try { var x = new URL(u); return x.protocol === 'https:' && x.hostname.slice(-10) === 'asfales.gr' ? x.href : null; } catch (e) { return null; } }
  function render(host) {
    if (host.getAttribute('data-ready')) return;
    host.setAttribute('data-ready', '1');
    var tab = host.getAttribute('data-tab') || 'product'; if (!TABS[tab]) tab = 'product';
    var nomos = host.getAttribute('data-nomos') || '';
    var limit = Math.max(1, Math.min(parseInt(host.getAttribute('data-limit'), 10) || 5, 10));
    var dark = host.getAttribute('data-theme') === 'dark';
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var style = el('style', null, CSS), box = el('div', 'w' + (dark ? ' dark' : ''));
    box.appendChild(el('p', 'h', 'Ειδοποιήσεις ασφάλειας' + (nomos ? ' · ' + nomos : '')));
    var list = el('ul'); list.appendChild(el('li', 'e', 'Φόρτωση…')); box.appendChild(list);
    var foot = el('p', 'f'), fa = el('a', null, 'asfales.gr'); fa.href = BASE; fa.target = '_blank'; fa.rel = 'noopener';
    foot.appendChild(document.createTextNode('Πηγή: ')); foot.appendChild(fa); box.appendChild(foot);
    root.appendChild(style); root.appendChild(box);
    var url = BASE + '/api/alerts?tab=' + encodeURIComponent(tab) + '&limit=' + limit + (nomos ? '&nomos=' + encodeURIComponent(nomos) : '');
    fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      list.textContent = '';
      var items = (d && d.alerts) || [];
      if (!items.length) { list.appendChild(el('li', 'e', 'Δεν υπάρχουν πρόσφατες ειδοποιήσεις.')); return; }
      items.forEach(function (a) {
        var li = el('li'), href = safe(a.url);
        var sev = el('span', 's', a.severity >= 4 ? 'Υψηλή' : a.severity === 3 ? 'Μέτρια' : 'Χαμηλή');
        sev.style.background = a.severity >= 4 ? '#DC2626' : a.severity === 3 ? '#D97706' : '#0D9488';
        var t = href ? el('a', 't', a.title_el || '') : el('span', null, a.title_el || '');
        if (href) { t.href = href; t.target = '_blank'; t.rel = 'noopener'; }
        li.appendChild(sev); li.appendChild(t);
        li.appendChild(el('div', 'm', (a.official_source || '') + ' · ' + String(a.published_at || '').slice(0, 10)));
        list.appendChild(li);
      });
    }).catch(function () { list.textContent = ''; list.appendChild(el('li', 'e', 'Δεν ήταν δυνατή η φόρτωση.')); });
  }
  function init() { var n = document.querySelectorAll('[data-asfales-widget]'); for (var i = 0; i < n.length; i++) render(n[i]); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
