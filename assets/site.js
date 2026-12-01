(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('portfolio-theme'); } catch (e) {}
  if (saved !== 'light' && saved !== 'dark') saved = null;

  function apply() {
    var dark = saved ? saved === 'dark' : false;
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
      try { localStorage.setItem('portfolio-theme', saved); } catch (e) {}
      apply();
    });
  });
  

  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var email = b.getAttribute('data-email');
      var out = b.parentElement.querySelector('.copied');
      function done(ok) { if (out) out.textContent = ok ? 'Copied' : email; }
      function fallback() {
        var field=document.createElement('textarea');
        field.value=email; field.style.position='fixed'; field.style.opacity='0'; field.setAttribute('readonly','');
        document.body.appendChild(field); field.select();
        var ok=false; try { ok=document.execCommand('copy'); } catch(e) {}
        field.remove(); b.focus(); done(ok);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function(){done(true);},fallback);
      } else fallback();
    });
  });

  var navLinks = document.querySelectorAll('.nav a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove('on'); });
        if (byId[e.target.id]) byId[e.target.id].classList.add('on');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });
  }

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
