(function () {
  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var theme = 'system', layout = 'studio', themeTimer;
  try { theme=localStorage.getItem('portfolio-theme-v2')||'system';  } catch(e){}
  if(['system','light','dark'].indexOf(theme)<0)theme='system';
  if(['studio','editorial','minimal'].indexOf(layout)<0)layout='studio';
  function apply(){
    var effective=theme==='system'?(system.matches?'dark':'light'):theme;
    if(root.getAttribute('data-theme')!==effective && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){root.classList.add('theme-changing');clearTimeout(themeTimer);themeTimer=setTimeout(function(){root.classList.remove('theme-changing');},350);}
    root.setAttribute('data-theme',effective);
    root.setAttribute('data-layout',layout);
    document.querySelectorAll('.theme-choice').forEach(function(s){s.value=theme;});
    var meta=document.querySelector('meta[name="theme-color"]');
    if(meta)meta.content=effective==='dark'?'#102126':'#f7f9f8';
    window.dispatchEvent(new Event('resize'));
  }
  function store(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  document.querySelectorAll('.theme-choice').forEach(function(s){s.addEventListener('change',function(){theme=s.value;store('portfolio-theme-v2',theme);apply();});});
  if(system.addEventListener)system.addEventListener('change',function(){if(theme==='system')apply();});else if(system.addListener)system.addListener(function(){if(theme==='system')apply();});
  window.addEventListener('storage',function(e){if(e.key==='portfolio-theme-v2'||e.key===null){try{theme=localStorage.getItem('portfolio-theme-v2')||'system';}catch(err){}if(['system','light','dark'].indexOf(theme)<0)theme='system';if(['studio','editorial','minimal'].indexOf(layout)<0)layout='studio';apply();}});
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
      function done(ok) { if (out) {out.textContent = ok ? 'Copied' : email;out.classList.remove('motion-feedback');requestAnimationFrame(function(){out.classList.add('motion-feedback');});} }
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
        navLinks.forEach(function (a) { a.classList.remove('on'); a.removeAttribute('aria-current'); });
        if (byId[e.target.id]) {byId[e.target.id].classList.add('on');byId[e.target.id].setAttribute('aria-current','location');}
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
      setTimeout(function () { target.scrollIntoView({ behavior: 'instant', block: 'start' }); }, 0);
    }
  }
  items.forEach(function (it) {
    set(it, false);
    it.querySelector('.xp-head').addEventListener('click', function () {
      var wasOpen = it.classList.contains('open');
      set(it, !wasOpen);
      history.replaceState(null, '', wasOpen ? '#experience' : '#' + it.id);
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

/* Standalone synthetic example; no network, credentials or company data. */
(function(){
 var out=document.getElementById('report-demo-output'),chart=document.getElementById('report-demo-chart');
 if(!out||!chart)return;
 const source=[{id:'A01',channel:'Display',spend:120,impressions:12000},{id:'A02',channel:'Video',spend:180,impressions:9000},{id:'A03',channel:'Display',spend:80,impressions:8000},{id:'A04',channel:'Native',spend:100,impressions:10000}];
 const total=(rows,key)=>rows.reduce((sum,r)=>sum+r[key],0);
 const base=total(source,'spend');
 const buttons=document.querySelectorAll('[data-report-mode]');
 const money=value=>value.toLocaleString('en-US',{style:'currency',currency:'USD'});
 buttons.forEach(btn=>btn.addEventListener('click',()=>{
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   const mode=btn.dataset.reportMode;
   const rows=source.map(row=>({...row}));
   if(mode==='duplicate') rows.push(rows[0]);
   if(mode==='major'||mode==='minor') rows[1].spend+=base*(mode==='major' ? .04 : .02);
   const spend=total(rows,'spend'), impressions=total(rows,'impressions');
   const duplicate=new Set(rows.map(r=>r.id)).size!==rows.length;
   const variance=Math.abs(spend-base)/base;
   const pass=!duplicate&&rows.length===source.length&&impressions===total(source,'impressions')&&variance<=.03;
   out.dataset.state=pass?'passed':'failed';
   const label=document.createElement('strong'),detail=document.createElement('p');
   label.textContent=pass?'Validation passed — report available':'Validation failed — report withheld';
   const reason=duplicate?'Duplicate key A01. Check the source join.':variance>.03?'Spend variance exceeds 3%. Investigate the video record.':variance?'Within the 3% spend tolerance.':'All records match the source.';
   detail.textContent=money(spend)+' spend · '+impressions.toLocaleString('en-US')+' impressions · '+Math.round(variance*100)+'% spend variance. '+reason;
   out.replaceChildren(label,detail);
   chart.replaceChildren();
   chart.hidden=!pass;
   if(!pass)return;
   const sums={};
   rows.forEach(x=>sums[x.channel]=(sums[x.channel]||0)+x.spend);
   for(const [channel,value] of Object.entries(sums)){
     const row=document.createElement('div'),name=document.createElement('span'),track=document.createElement('span'),bar=document.createElement('span'),amount=document.createElement('strong');
     name.textContent=channel;track.className='demo-track';bar.className='demo-fill';
     bar.style.width=value/spend*100+'%';bar.style.setProperty('--motion-delay',(chart.childElementCount*85)+'ms');amount.textContent=money(value);
     track.append(bar);row.append(name,track,amount);chart.append(row);
   }
 }));
})();
/* Shared interaction polish: finite entrance cues, accessible scroll progress,
   and feedback for existing controls. No pointer followers or external dependencies. */
(function(){
  var root=document.documentElement;
  var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  var pending=false;
  function progress(){
    pending=false;
    var max=root.scrollHeight-root.clientHeight;
    root.style.setProperty('--reading-progress', max>0 ? Math.min(1,Math.max(0,window.scrollY/max)).toFixed(4) : 0);
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(progress);}}
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  if('ResizeObserver' in window){new ResizeObserver(schedule).observe(document.body);}
  schedule();
  if(!motion.matches && 'IntersectionObserver' in window){
    var entered=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(!entry.isIntersecting)return;
        entry.target.classList.add('motion-enter');
        entered.unobserve(entry.target);
      });
    }, {threshold:.12});
    document.querySelectorAll('.home .sec-h,.case-viz,.demo-lab').forEach(function(el){entered.observe(el);});
  }
  document.querySelectorAll('.demo-actions button,.choice button').forEach(function(button){
    button.addEventListener('click',function(){
      if(motion.matches)return;
      var target=document.getElementById('report-demo-output') || document.getElementById('share');
      if(!target)return;
      target.classList.remove('motion-feedback');
      requestAnimationFrame(function(){target.classList.add('motion-feedback');});
    });
  });
})();

/* Motion choreography: use intersection events once, never track the pointer. */
(function(){
 var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 if(motion.matches)return;
 document.querySelectorAll('.case-index-icon svg path,.case-index-icon svg circle,.case-index-icon svg rect,.case-index-icon svg ellipse').forEach(function(shape){
  shape.setAttribute('pathLength','1');
 });
 if(!('IntersectionObserver' in window))return;
 var observer=new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
   if(!entry.isIntersecting)return;
   var el=entry.target;
   if(motion.matches){observer.unobserve(el);return;}
   if(el.classList.contains('case-viz')){
    el.querySelectorAll('.case-viz-node,.case-viz-arrow,.case-viz-branch-lines,.case-viz-merge').forEach(function(node,index){
      node.style.setProperty('--motion-delay',Math.min(index,10)*65+'ms');
    });
    el.classList.add('motion-diagram');
   }else if(el.classList.contains('audit-results')){
    el.querySelectorAll('.audit-bars span').forEach(function(bar,index){bar.style.setProperty('--motion-delay',Math.min(index,8)*55+'ms');});
    el.classList.add('motion-bars');
   }else{
    el.classList.add('motion-cascade');
   }
   observer.unobserve(el);
  });
 },{threshold:.12});
 document.querySelectorAll('.case-index-link,.home .xp-item,.home #projects .card,.home .recognition-item,.case-viz,.audit-results,.career-story .note-sec:not(.demo-lab)').forEach(function(el){
  var siblings=Array.from(el.parentElement.children);
  el.style.setProperty('--motion-delay',Math.min(siblings.indexOf(el)%3,2)*65+'ms');
  observer.observe(el);
 });
})();

/* Click and navigation cues: bars at the pointer, bars beside the section heading,
   and a chart line under the header after a page change. */
(function(){
 var motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 var KEY='portfolio-nav-line';
 function bars(cls){var el=document.createElement('span');el.className=cls;el.setAttribute('aria-hidden','true');for(var i=0;i<4;i++)el.appendChild(document.createElement('i'));return el;}
 function later(el,ms){setTimeout(function(){el.remove();},ms);}
 function heading(id){
  var section=document.getElementById(id),h=section&&section.querySelector('h2');
  if(!h)return;
  var old=h.querySelector('.nav-bars');if(old)old.remove();
  var el=bars('nav-bars');h.appendChild(el);later(el,1600);
 }
 document.addEventListener('click',function(e){
  if(motion.matches||e.defaultPrevented&&!e.target.closest('[data-open]'))return;
  var hit=e.target.closest('a,button,summary');
  if(!hit)return;
  if(e.clientX||e.clientY){
   var mark=bars('click-mark');
   mark.style.left=Math.min(Math.max(e.clientX,20),window.innerWidth-20)+'px';
   mark.style.top=Math.max(e.clientY,46)+'px';
   document.body.appendChild(mark);later(mark,560);
  }
  if(hit.tagName!=='A'||hit.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey)return;
  var url=new URL(hit.href,location.href);
  if(url.origin!==location.origin)return;
  if(url.pathname===location.pathname){if(url.hash)heading(url.hash.slice(1));return;}
  try{sessionStorage.setItem(KEY,url.hash.slice(1)||'page');}catch(err){}
 });
 var from=null;
 try{from=sessionStorage.getItem(KEY);sessionStorage.removeItem(KEY);}catch(err){}
 if(!from||motion.matches)return;
 var top=document.querySelector('.top');
 var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('class','nav-line');svg.setAttribute('viewBox','0 0 1000 64');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 path.setAttribute('d','M0 54 L110 44 L210 50 L330 30 L440 38 L560 20 L670 30 L790 12 L890 20 L1000 4');
 svg.appendChild(path);
 if(top)svg.style.setProperty('--nav-line-top',Math.round(top.getBoundingClientRect().height+4)+'px');
 document.body.appendChild(svg);later(svg,1300);
 if(from!=='page')heading(from);
})();
