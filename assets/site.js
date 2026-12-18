(function () {
  var d = document, root = d.documentElement;
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Menu en verre dès qu'on défile
  var head = d.querySelector('.lp-header');
  function onScroll() { if (head) head.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu « Ressources » : fermeture au clic extérieur et à Échap
  d.querySelectorAll('.lp-menu').forEach(function (m) {
    d.addEventListener('click', function (e) { if (m.open && !m.contains(e.target)) m.open = false; });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.open) { m.open = false; m.querySelector('summary').focus(); } });
  });

  // Apparition au défilement
  var sel = '.fx-head,.fx-stage,.fx-strip li,.fk-head,.fk-track,.fk-nav,.products>*,.ab-copy,.ab-art,.ab-list>li,.closing,.pr-card,.pr-note,.gx-filters,.gx-grid>li,.sf-brand,.sf-col,.sf-cta,.guide-step,.dx-track>li,.dx-ready,.cl-item,.rm-col,.sp-card';
  if ('IntersectionObserver' in window && !reduce) {
    var els = [].slice.call(d.querySelectorAll(sel)), vh = window.innerHeight;
    els.forEach(function (el) {
      el.setAttribute('data-reveal', '');
      var i = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--rd', (i % 6) * 80 + 'ms');
      if (el.getBoundingClientRect().top < vh) el.classList.add('done');
      el.addEventListener('animationend', function (e) { if (e.target === el) { el.classList.remove('in'); el.classList.add('done'); } });
    });
    root.classList.add('rv');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { if (!el.classList.contains('done')) io.observe(el); });
  }

  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  // Illustrations qui s'inclinent avec la souris
  if (fine && !reduce) {
    d.querySelectorAll('[data-tilt]').forEach(function (el) {
      var host = el.parentElement;
      host.addEventListener('pointermove', function (e) {
        var r = host.getBoundingClientRect();
        el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 8).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 6).toFixed(2) + 'deg');
      });
      host.addEventListener('pointerleave', function () { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); });
    });
    // Halo qui suit la souris sur les cartes
    d.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.ab-row,.gx-card,.pr-card');
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  // Tarifs : choix rapide du nombre d'utilisateurs
  var pick = d.querySelector('.pr-pick'), menu = d.querySelector('.pr-menu'), count = d.getElementById('users');
  if (pick && menu && count) {
    var open = function (on) {
      menu.hidden = !on;
      pick.setAttribute('aria-expanded', String(on));
      if (on) (menu.querySelector('[data-n="' + count.value + '"]') || menu.querySelector('button')).focus();
    };
    pick.addEventListener('click', function () { open(menu.hidden); });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      count.value = b.getAttribute('data-n');
      count.dispatchEvent(new Event('input', { bubbles: true }));
      count.dispatchEvent(new Event('change', { bubbles: true }));
      open(false); pick.focus();
    });
    menu.addEventListener('keydown', function (e) {
      var bs = [].slice.call(menu.querySelectorAll('button')), i = bs.indexOf(d.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); bs[Math.min(i + 1, bs.length - 1)].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); bs[Math.max(i - 1, 0)].focus(); }
      else if (e.key === 'Escape') { open(false); pick.focus(); }
    });
    d.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target) && !pick.contains(e.target)) open(false); });
    var size = function () { d.querySelectorAll('.pr-card .price').forEach(function (p) { p.classList.toggle('long', p.textContent.length > 9); }); };
    count.addEventListener('input', function () {
      size();
      d.querySelectorAll('.pr-card .price').forEach(function (p) { p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); });
    });
    size();
  }

  // Guides : recherche, filtres et raccourci ⌘K / Ctrl K
  var q = d.getElementById('gx-q');
  if (q) {
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
    var items = [].slice.call(d.querySelectorAll('.gx-grid>li')), chips = [].slice.call(d.querySelectorAll('.gx-chip'));
    var empty = d.querySelector('.gx-empty'), filter = 'all';
    items.forEach(function (li) { li._q = norm(li.getAttribute('data-q')); });
    var apply = function () {
      var t = norm(q.value.trim()), n = 0;
      items.forEach(function (li) {
        var ok = (filter === 'all' || (' ' + li.getAttribute('data-cat') + ' ').indexOf(' ' + filter + ' ') >= 0) && (!t || li._q.indexOf(t) >= 0);
        li.hidden = !ok; if (ok) { n++; li.classList.add('done'); }
      });
      empty.hidden = n > 0;
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        filter = c.getAttribute('data-f');
        chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        apply();
      });
    });
    q.addEventListener('input', apply);
    d.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); }
      else if (e.key === 'Escape' && d.activeElement === q && q.value) { q.value = ''; apply(); }
    });
    var pq = new URLSearchParams(location.search).get('q');
    if (pq) { q.value = pq; apply(); }
  }
  if (!/Mac|iPhone|iPad/.test(navigator.platform)) d.querySelectorAll('.gx-search kbd,.dx-search kbd').forEach(function (k) { k.textContent = 'Ctrl K'; });

  // Docs et Guides : barre latérale, recherche, progression, étape en cours
  var side = d.querySelector('.dx-side');
  if (side) {
    var tg = side.querySelector('.dx-toggle');
    tg.addEventListener('click', function () { tg.setAttribute('aria-expanded', String(side.classList.toggle('open'))); });
    var dq = d.getElementById('dx-q'), lis = [].slice.call(side.querySelectorAll('.dx-nav li')), dets = [].slice.call(side.querySelectorAll('.dx-nav details'));
    var was = dets.map(function (x) { return x.open; });
    lis.forEach(function (li) { li._q = norm(li.textContent); });
    dq.addEventListener('input', function () {
      var t = norm(dq.value.trim());
      if (!t) { lis.forEach(function (li) { li.hidden = false; }); dets.forEach(function (x, i) { x.open = was[i]; }); return; }
      lis.forEach(function (li) { if (!li.querySelector('ul')) li.hidden = li._q.indexOf(t) < 0; });
      lis.forEach(function (li) {
        var ul = li.querySelector('ul'); if (!ul) return;
        var any = [].some.call(ul.children, function (c) { return !c.hidden; });
        li.hidden = !any; li.querySelector('details').open = any;
      });
    });
    dq.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && dq.value.trim()) location.href = dq.getAttribute('data-guides') + '?q=' + encodeURIComponent(dq.value.trim());
      if (e.key === 'Escape') { dq.value = ''; dq.dispatchEvent(new Event('input')); }
    });
    d.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!side.querySelector('.dx-panel').offsetParent) { side.classList.add('open'); tg.setAttribute('aria-expanded', 'true'); } dq.focus(); dq.select(); }
    });
  }
  // Squelettes : un fond animé tant que l'image charge
  [].forEach.call(d.querySelectorAll('main img'), function (im) {
    if (im.complete && im.naturalWidth) return;
    im.classList.add('sk');
    var done = function () { im.classList.remove('sk'); };
    im.addEventListener('load', done); im.addEventListener('error', done);
  });
  // Nouveautés : filtre par mois
  var clChips = [].slice.call(d.querySelectorAll('.cl-filters .gx-chip'));
  if (clChips.length) {
    var clItems = [].slice.call(d.querySelectorAll('.cl-item'));
    clChips.forEach(function (c) {
      c.addEventListener('click', function () {
        var m = c.getAttribute('data-m');
        clChips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
        clItems.forEach(function (li) { li.hidden = m !== 'all' && li.getAttribute('data-m') !== m; if (!li.hidden) li.classList.add('done'); });
      });
    });
  }
  var bar = d.querySelector('.dx-progress i');
  if (bar) {
    var prog = function () { var h = root.scrollHeight - window.innerHeight; bar.style.width = (h > 0 ? window.scrollY / h * 100 : 0) + '%'; };
    window.addEventListener('scroll', prog, { passive: true }); prog();
  }
  var spyLinks = [].slice.call(d.querySelectorAll('a.dx-step,.dx-toc a'));
  if (spyLinks.length) {
    var heads = [], seen = {};
    spyLinks.forEach(function (a) { var id = a.getAttribute('href').slice(1); if (!seen[id] && d.getElementById(id)) { seen[id] = 1; heads.push(d.getElementById(id)); } });
    var spy2 = function () {
      var cur = null, lim = window.innerHeight * 0.35;
      heads.forEach(function (h) { if (h.getBoundingClientRect().top < lim) cur = h.id; });
      spyLinks.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur); });
    };
    window.addEventListener('scroll', spy2, { passive: true }); spy2();
  }
})();
