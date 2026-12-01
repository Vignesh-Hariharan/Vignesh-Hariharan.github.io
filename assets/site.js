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

/* Experience panels: brief first, detail on request. */
(function () {
  var items = [].slice.call(document.querySelectorAll('.xp-item'));
  if (!items.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function set(item, open) {
    item.classList.toggle('open', open);
    item.querySelector('.xp-head').setAttribute('aria-expanded', String(open));
  }
  function show(id, scroll) {
    var target = null;
    items.forEach(function (it) { set(it, it.id === id); if (it.id === id) target = it; });
    if (target && scroll) {
      setTimeout(function () { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, reduce ? 0 : 60);
    }
  }
  items.forEach(function (it) {
    it.querySelector('.xp-head').addEventListener('click', function () {
      var wasOpen = it.classList.contains('open');
      items.forEach(function (x) { set(x, false); });
      if (!wasOpen) { set(it, true); history.replaceState(null, '', '#' + it.id); }
    });
  });
  document.querySelectorAll('[data-open]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var id = a.getAttribute('data-open');
      history.replaceState(null, '', '#' + id);
      show(id, true);
    });
  });
  function fromHash() {
    var id = location.hash.slice(1);
    if (items.some(function (i) { return i.id === id; })) show(id, true);
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
