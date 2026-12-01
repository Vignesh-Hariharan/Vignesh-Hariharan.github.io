(function () {
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved !== 'light' && saved !== 'dark') saved = null;

  function apply() {
    var dark = saved ? saved === 'dark' : system.matches;
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    document.querySelectorAll('.theme').forEach(function (b) {
      b.setAttribute('aria-pressed', String(dark));
      b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }
  apply();
  document.querySelectorAll('.theme').forEach(function (b) {
    b.addEventListener('click', function () {
      saved = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', saved); } catch (e) {}
      apply();
    });
  });
  if (system.addEventListener) system.addEventListener('change', function () { if (!saved) apply(); });

  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var email = b.getAttribute('data-email');
      var out = b.parentElement.querySelector('.copied');
      function done(ok) { if (out) out.textContent = ok ? 'Copied' : email; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  });

  var picker = document.querySelector('.choice');
  if (picker) {
    var total = Number(picker.getAttribute('data-total'));
    var money = function (x) { return '$' + Math.round(x).toLocaleString('en-US'); };
    picker.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var paid = Number(b.getAttribute('data-paid'));
        picker.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        document.getElementById('paid').textContent = money(paid);
        document.getElementById('other').textContent = money(total - paid);
        document.getElementById('share').textContent = Math.round(100 * paid / total) + '% of revenue to paid media';
        document.getElementById('paid-bar').style.width = (100 * paid / total) + '%';
      });
    });
  }
})();
