// Page d'accueil : démo des couleurs, carrousel des fonctionnalités, lien actif du menu.
(function () {
  // Démo : choisir une colonne, puis une couleur
  var win = document.querySelector('.fx-win');
  if (win) {
    var lanes = [].slice.call(win.querySelectorAll('.lane'));
    var swatches = [].slice.call(document.querySelectorAll('.fx-sw button'));
    var selected = lanes[0];
    var pick = function (lane) {
      selected = lane;
      lanes.forEach(function (l) { l.classList.toggle('on', l === lane); l.setAttribute('aria-pressed', String(l === lane)); });
    };
    lanes.forEach(function (lane) {
      lane.tabIndex = 0;
      lane.setAttribute('role', 'button');
      lane.addEventListener('click', function () { win.classList.add('touched'); pick(lane); });
      lane.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); win.classList.add('touched'); pick(lane); }
      });
    });
    if (lanes.length) pick(lanes[0]);
    swatches.forEach(function (b) {
      b.addEventListener('click', function () {
        swatches.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        win.classList.add('touched');
        if (selected) selected.style.setProperty('--tone', b.getAttribute('data-c'));
      });
    });
  }

  // Carrousel
  var track = document.querySelector('.fk-track');
  if (track) {
    var cards = [].slice.call(track.children);
    var dots = [].slice.call(document.querySelectorAll('.fk-dots i'));
    var prev = document.querySelector('.fk-prev');
    var next = document.querySelector('.fk-next');
    var rtl = function () { return getComputedStyle(track).direction === 'rtl'; };
    var step = function () { return cards.length > 1 ? Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) : track.clientWidth; };
    var update = function () {
      var max = track.scrollWidth - track.clientWidth;
      var pos = Math.abs(track.scrollLeft);
      var page = max > 0 ? Math.round(pos / max * (dots.length - 1)) : 0;
      dots.forEach(function (d, i) { d.classList.toggle('on', i === page); });
      var r = track.getBoundingClientRect(), centre = r.left + r.width / 2, best = 0, bestD = Infinity;
      cards.forEach(function (c, i) { var b = c.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - centre); if (d < bestD) { bestD = d; best = i; } });
      cards.forEach(function (c, i) { c.classList.toggle('on', i === best); });
      prev.disabled = pos < 4;
      next.disabled = pos > max - 4;
    };
    var go = function (n) { track.scrollBy({ left: (rtl() ? -1 : 1) * n * step(), behavior: 'smooth' }); };
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      go((e.key === 'ArrowRight') !== rtl() ? 1 : -1);
    });
    var frame;
    track.addEventListener('scroll', function () { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', update);
    track.scrollLeft = (rtl() ? -1 : 1) * step(); // la carte « Labels » ouvre le carrousel, comme sur la maquette
    update();
  }

  // Menu : « Fonctionnalités » est actif tant que ses sections sont à l'écran
  var links = document.querySelectorAll('.lp-links > a');
  var sections = document.querySelectorAll('.fx, .fk');
  if (links.length > 1 && sections.length && 'IntersectionObserver' in window) {
    var home = links[0], feat = links[1], visible = new Set();
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      if (visible.size) { home.removeAttribute('aria-current'); feat.setAttribute('aria-current', 'location'); }
      else { feat.removeAttribute('aria-current'); home.setAttribute('aria-current', 'page'); }
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }
})();
