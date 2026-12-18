(function () {
  var langMenu = document.querySelector('details.lang');
  if (langMenu) {
    document.addEventListener('click', function (e) { if (langMenu.open && !langMenu.contains(e.target)) langMenu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && langMenu.open) { langMenu.open = false; langMenu.querySelector('summary').focus(); } });
  }
  var dialog = document.getElementById('trial');
  document.querySelectorAll('[data-trial]').forEach(function (button) {
    button.addEventListener('click', function () {
      if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
      else location.href = button.getAttribute('data-fallback') || '#trial';
    });
  });
  if (dialog) dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function select(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
      e.preventDefault();
      var next = e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs[tabs.length - 1] : tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });
  document.querySelectorAll('[data-lane]').forEach(function (input) {
    input.addEventListener('input', function () { document.getElementById(input.dataset.lane).style.setProperty('--tone', input.value); });
  });
  var sample = document.getElementById('sample');
  if (sample) [['font-size', 'font-size', 'px'], ['line-height', 'line-height', ''], ['reading-width', 'max-width', '%']].forEach(function (s) {
    var input = document.getElementById(s[0]);
    input.addEventListener('input', function () { sample.style.setProperty(s[1], input.value + s[2]); });
  });
  // Anonymous visit statistics (Umami, no cookies; see ANALYTICS in build-site.mjs): which buttons
  // and links people use, whether they try the demo, and how long a page stays open in front of them.
  function track(name, data) { if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data); }
  var STORES = [['marketplace.atlassian.com/apps/2391653742', 'Install: Jira app'], ['marketplace.atlassian.com/apps/3987520951', 'Install: Confluence app'], ['chromewebstore.google.com', 'Get extension: Chrome'], ['microsoftedge.microsoft.com', 'Get extension: Edge'], ['addons.mozilla.org', 'Get extension: Firefox']];
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('a, button, summary') : null;
    if (!el) return;
    var href = el.getAttribute('href') || '';
    var mail = href.indexOf('mailto:') === 0;
    var name = 'Click';
    STORES.forEach(function (s) { if (href.indexOf(s[0]) >= 0) name = s[1]; });
    if (name === 'Click') {
      if (el.hasAttribute('data-trial')) name = 'Try it free';
      else if (el.closest('details.lang')) name = el.tagName === 'SUMMARY' ? 'Language menu' : 'Switch language';
      else if (mail) name = 'Email us';
      else if (el.getAttribute('role') === 'tab') name = 'Demo tab';
      else if (/^https?:/.test(href) && href.indexOf(location.host) < 0) name = 'External link';
    }
    var text = (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    track(name, { label: text, to: mail ? 'email' : href.split('?')[0].slice(0, 200) });
  }, true);
  var tried = false;
  document.querySelectorAll('[data-lane], #font-size, #line-height, #reading-width').forEach(function (input) {
    input.addEventListener('change', function () { if (!tried) { tried = true; track('Tried the demo', { control: input.id || input.dataset.lane }); } });
  });
  var seen = 0, marks = [[15, 'Stayed 15 s'], [60, 'Stayed 1 min'], [180, 'Stayed 3 min']];
  var timer = setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    seen += 5;
    if (seen >= marks[0][0]) { track(marks.shift()[1]); if (!marks.length) clearInterval(timer); }
  }, 5000);
})();
