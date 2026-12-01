(function () {
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var theme = 'system', layout = 'studio';
  try { theme=localStorage.getItem('portfolio-theme-v2')||'system'; layout=localStorage.getItem('portfolio-layout-v2')||'studio'; } catch(e){}
  if(['system','light','dark'].indexOf(theme)<0)theme='system';
  if(['studio','editorial','minimal'].indexOf(layout)<0)layout='studio';
  function apply(){
    var effective=theme==='system'?(system.matches?'dark':'light'):theme;
    root.setAttribute('data-theme',effective);
    root.setAttribute('data-layout',layout);
    document.querySelectorAll('.theme-choice').forEach(function(s){s.value=theme;});
    document.querySelectorAll('.layout-choice').forEach(function(s){s.value=layout;});
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=effective==='dark'?'#101a29':'#f8fafc';
    window.dispatchEvent(new Event('resize'));
  }
  function store(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  document.querySelectorAll('.theme-choice').forEach(function(s){s.addEventListener('change',function(){theme=s.value;store('portfolio-theme-v2',theme);apply();});});
  document.querySelectorAll('.layout-choice').forEach(function(s){s.addEventListener('change',function(){layout=s.value;store('portfolio-layout-v2',layout);apply();});});
  if(system.addEventListener)system.addEventListener('change',function(){if(theme==='system')apply();});else if(system.addListener)system.addListener(function(){if(theme==='system')apply();});
  window.addEventListener('storage',function(e){if(e.key==='portfolio-theme-v2'||e.key==='portfolio-layout-v2'||e.key===null){try{theme=localStorage.getItem('portfolio-theme-v2')||'system';layout=localStorage.getItem('portfolio-layout-v2')||'studio';}catch(err){}if(['system','light','dark'].indexOf(theme)<0)theme='system';if(['studio','editorial','minimal'].indexOf(layout)<0)layout='studio';apply();}});
  document.querySelectorAll('.nav').forEach(function(nav){
    var menu=nav.querySelector('.nav-menu'), appearance=nav.querySelector('.appearance');
    if(!menu)return;
    function close(){nav.classList.remove('menu-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');}
    menu.addEventListener('click',function(){var open=nav.classList.toggle('menu-open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');if(open&&appearance)appearance.open=false;});
    nav.querySelectorAll('.nav-links a').forEach(function(a){a.addEventListener('click',close);});
    if(appearance)appearance.addEventListener('toggle',function(){if(appearance.open)close();});
    document.addEventListener('click',function(e){if(!nav.contains(e.target)){close();if(appearance)appearance.open=false;}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(appearance&&appearance.open){appearance.open=false;appearance.querySelector('summary').focus();}else if(nav.classList.contains('menu-open')){close();menu.focus();}}});
  });
  root.classList.add('nav-ready');
  apply();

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
    item.querySelector('.xp-control-text').textContent = open ? 'Hide experience' : 'View experience';
    item.querySelector('.xp-body').inert = !open;
  }
  function show(id, scroll) {
    var target = null;
    items.forEach(function (it) { if (it.id === id) { set(it, true); target = it; } });
    if (target && scroll) {
      setTimeout(function () { target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, reduce ? 0 : 60);
    }
  }
  items.forEach(function (it) {
    set(it, false);
    it.querySelector('.xp-head').addEventListener('click', function () {
      var wasOpen = it.classList.contains('open');
      set(it, !wasOpen);
      if (!wasOpen) history.replaceState(null, '', '#' + it.id);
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
  document.documentElement.classList.add('xp-ready');
  fromHash();
})();

/* Motion layer: custom cursor, page reveals, section dots, reading progress. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* reading progress */
  var bar = document.querySelector('.read-progress');
  function progress() {
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
  }

  /* pages: each top-level section rises into place as it enters */
  var pages = [].slice.call(document.querySelectorAll('main > section, body > footer.foot-cta'));
  pages.forEach(function (p, i) { p.classList.add('page'); if (i === 0) p.style.setProperty('--p', 1); });
  function reveal() {
    if (reduce) return;
    var vh = window.innerHeight;
    pages.forEach(function (p, i) {
      if (i === 0) return;
      var top = p.getBoundingClientRect().top;
      var t = Math.max(0, Math.min(1, (vh - top) / (vh * 0.38)));
      p.style.setProperty('--p', t.toFixed(3));
    });
  }

  /* section dots */
  var dots = [].slice.call(document.querySelectorAll('.page-dots a'));
  function spy() {
    if (!dots.length) return;
    var mid = window.innerHeight * 0.4, current = 'top';
    dots.forEach(function (d) {
      var id = d.getAttribute('data-dot');
      var el = id === 'top' ? document.querySelector('.hero') : document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= mid) current = id;
    });
    dots.forEach(function (d) { d.classList.toggle('on', d.getAttribute('data-dot') === current); });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { progress(); reveal(); spy(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* case-note sections and lifecycle graphic fade in once */
  var once = [].slice.call(document.querySelectorAll('.note-sec, .lifecycle, .case-index-link, .case-viz, .xp-item'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -5% 0px' });
    once.forEach(function (el) { el.classList.add('will-in'); io.observe(el); });
  }

  /* once someone opens a panel, stop the toggles glowing */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.xp-head, [data-open]')) root.classList.add('xp-seen');
  });

  /* custom cursor: a dot that tracks the pointer and a ring that follows and grows over links */
  if (!fine || reduce) return;
  var dot = document.createElement('div'), ring = document.createElement('div');
  dot.className = 'cur-dot'; ring.className = 'cur-ring';
  document.body.appendChild(ring); document.body.appendChild(dot);
  root.classList.add('has-cursor');
  var x = -100, y = -100, rx = -100, ry = -100;
  window.addEventListener('mousemove', function (e) {
    x = e.clientX; y = e.clientY;
    dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    root.classList.add('cur-live');
  }, { passive: true });
  document.addEventListener('mouseleave', function () { root.classList.remove('cur-live'); });
  document.addEventListener('mouseover', function (e) {
    var t = e.target.closest ? e.target.closest('a, button, summary, [data-open], .xp-head, .case-index-link, label, input, select, textarea') : null;
    root.classList.toggle('cur-hover', !!t);
    root.classList.toggle('cur-text', !!(t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
  });
  window.addEventListener('mousedown', function () { root.classList.add('cur-down'); });
  window.addEventListener('mouseup', function () { root.classList.remove('cur-down'); });
  (function loop() {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    requestAnimationFrame(loop);
  })();
})();

/* Standalone synthetic example; no network, credentials or company data. */
(function(){
 var out=document.getElementById('report-demo-output'),chart=document.getElementById('report-demo-chart');
 if(!out||!chart)return;
 var source=[{id:'A01',channel:'Display',spend:120,impressions:12000},{id:'A02',channel:'Video',spend:180,impressions:9000},{id:'A03',channel:'Display',spend:80,impressions:8000},{id:'A04',channel:'Native',spend:100,impressions:10000}];
 function total(rows,key){return rows.reduce(function(s,r){return s+r[key];},0);}
 document.querySelectorAll('[data-report-mode]').forEach(function(btn){btn.addEventListener('click',function(){
  var rows=source.slice();if(btn.dataset.reportMode==='duplicate')rows.push(source[0]);
  var spend=total(rows,'spend'),impressions=total(rows,'impressions'),unique=new Set(rows.map(function(x){return x.id;})).size;
  var passed=unique===rows.length&&rows.length===source.length&&spend===total(source,'spend')&&impressions===total(source,'impressions');
  out.dataset.state=passed?'passed':'failed';
  out.innerHTML='';var label=document.createElement('strong'),detail=document.createElement('p');label.textContent=passed?'Validation passed — report available':'Validation failed — report withheld';detail.textContent=passed?'4 unique records · $480 spend · 39,000 impressions. Source and extract reconcile.':(rows.length-unique)+' duplicate key · $'+spend+' spend · '+impressions.toLocaleString('en-US')+' impressions. Investigate A01 before delivery.';out.append(label,detail);
  chart.innerHTML='';chart.hidden=!passed;if(!passed)return;
  var sums={};rows.forEach(function(x){sums[x.channel]=(sums[x.channel]||0)+x.spend;});
  Object.keys(sums).forEach(function(k){var row=document.createElement('div'),name=document.createElement('span'),track=document.createElement('span'),bar=document.createElement('span'),amount=document.createElement('strong');name.textContent=k;track.className='demo-track';bar.className='demo-fill';bar.style.width=(sums[k]/spend*100)+'%';amount.textContent='$'+sums[k];track.append(bar);row.append(name,track,amount);chart.append(row);});
 });});
})();
