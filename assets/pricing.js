(function () {
  var page = document.querySelector('main.pricing');
  var limits = [100, 250, 1000, Infinity];
  var rates = {"jira":[90,70,50,35],"confluence":[80,60,40,25]};
  function monthlyCents(users, cents) {
    if (users <= 10) return 0;
    var total = 0, lower = 0;
    for (var i = 0; i < limits.length; i++) {
      total += (Math.min(users, limits[i]) - lower) * cents[i];
      if (users <= limits[i]) break;
      lower = limits[i];
    }
    return total;
  }
  var count = document.getElementById('users');
  var error = document.getElementById('count-error');
  var usd = new Intl.NumberFormat(page.dataset.locale, { style: 'currency', currency: 'USD' });
  var subs = [].slice.call(document.querySelectorAll('.pr-sub'));
  subs.forEach(function (s) { s.setAttribute('data-free-text', s.textContent); });
  var whole = new Intl.NumberFormat(page.dataset.locale);
  function update() {
    var valid = count.validity.valid && Number.isInteger(count.valueAsNumber);
    error.hidden = valid;
    count.setAttribute('aria-invalid', String(!valid));
    Object.keys(rates).forEach(function (app) {
      var cents = valid ? monthlyCents(count.valueAsNumber, rates[app]) : null;
      document.getElementById(app + '-price').textContent = cents === null ? '—' : cents === 0 ? page.dataset.free : usd.format(cents / 100) + page.dataset.month;
    });
    subs.forEach(function (s) {
      s.textContent = valid && count.valueAsNumber > 10 && page.dataset.sub ? page.dataset.sub.replace('{n}', whole.format(count.valueAsNumber)) : s.getAttribute('data-free-text');
    });
  }
  count.addEventListener('input', update);
  count.addEventListener('change', function () {
    if (window.umami && count.validity.valid) window.umami.track('Pricing estimate', { users: count.valueAsNumber });
  });
  update();
})();
