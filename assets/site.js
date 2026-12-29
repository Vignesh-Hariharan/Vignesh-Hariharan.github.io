const toggle = document.querySelector('#menu');
const links = document.querySelector('#links');
function showMenu(open){
  toggle.setAttribute('aria-expanded',String(open));
  links.classList.toggle('visible', open);
  toggle.textContent=open?'Close':'Menu';
}
toggle.addEventListener('click',()=>showMenu(!links.classList.contains('visible')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))showMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('visible')){showMenu(false);toggle.focus()}});
// Support links shared from the single-file portfolio.
const sections = new Map([
  ['#projects-attribution', 'projects/attribution/'],
  ['#projects-commerce', 'projects/commerce/'],
  ['#projects-fraud', 'projects/fraud/'],
  ['#projects-salesforce', 'projects/salesforce/'],
  ['#work-brand-lift', 'work/brand-lift/'],
  ['#work-campaign-measurement', 'work/campaign-measurement/'],
  ['#work-catalog-automation', 'work/catalog-automation/'],
  ['#work-defect-prevention', 'work/defect-prevention/'],
  ['#work-operational-bi', 'work/operational-bi/'],
  ['#work-reporting-automation', 'work/reporting-automation/'],
  ['#work-retailer-launches', 'work/retailer-launches/'],
]);
// Resolve shared section links and open employer details when linked directly.
const collectionAnchors = {'/experience/':'experience','/work/':'professional-work','/projects/':'projects','/about/':'about','/contact/':'contact'};
const collectionAnchor = collectionAnchors[location.pathname.replace(/\/?$/, '/')];
if (collectionAnchor) location.replace('/'+(location.hash || '#'+collectionAnchor));
function expandFromLink(){
 if(location.pathname !== '/') return;
 const hash=location.hash;
 const historic=sections.get(hash);
 if(historic){location.replace('/'+historic);return;}
 const normalized=hash.replace(/^#xp-/, '#');
 if(normalized!==hash){location.replace('/'+normalized);return;}
 const target=document.getElementById(hash.slice(1));
 if(target?.matches('details.employer'))target.open=true;
}
function updateCurrentSection(){
 if(location.pathname!=='/' || !links)return;
 const nav=Array.from(links.querySelectorAll('a[href^="/#"]'));
 const point=window.scrollY+Math.min(200, window.innerHeight*.32);
 let active=nav[0];
 for(const a of nav){
   const section=document.getElementById(a.hash.slice(1));
   if(section && section.getBoundingClientRect().top+window.scrollY<=point)active=a;
 }
 if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-8)active=nav[nav.length-1];
 for(const a of nav){a.toggleAttribute('data-here',a===active);if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
}
window.addEventListener('scroll',updateCurrentSection,{passive:true});
window.addEventListener('resize',updateCurrentSection);
window.addEventListener('load',updateCurrentSection);
updateCurrentSection();
expandFromLink();
window.addEventListener('hashchange',expandFromLink);
(function(){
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

// Keep direct file links available for new tabs and browsers without dialogs.
function showDocument(link, image) {
  const viewer = document.createElement('dialog');
  viewer.className = image ? 'document-viewer image-viewer' : 'document-viewer';
  viewer.setAttribute('aria-label', image ? 'Full-size image' : 'Résumé');
  const toolbar = document.createElement('div');
  const file = document.createElement('a');
  file.href = link.href;
  file.textContent = image ? 'Open full image' : 'Save résumé PDF';
  if (image) {
    file.target = '_blank';
    file.rel = 'noopener';
  } else {
    file.download = 'Vignesh-Hariharan-Resume.pdf';
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close';
  close.addEventListener('click', () => viewer.close());
  toolbar.append(file, close);
  viewer.append(toolbar);

  const content = document.createElement(image ? 'img' : 'iframe');
  if (image) {
    content.alt = image.alt;
    content.addEventListener('click', () => content.classList.toggle('zoomed'));
  } else {
    content.title = 'Vignesh Hariharan résumé';
  }
  content.src = link.href;
  viewer.append(content);
  viewer.addEventListener('close', () => viewer.remove(), {once:true});
  document.body.append(viewer);
  viewer.showModal();
  close.focus();
}

if (window.HTMLDialogElement && HTMLDialogElement.prototype.showModal) {
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const link = e.target.closest('a[href]');
    if (!link || link.closest('dialog')) return;
    const image = link.matches('a[href*="assets/img/"]') && link.querySelector('img');
    const resume = link.pathname.endsWith('/Vignesh-Hariharan-Resume.pdf');
    if (!image && !(resume && navigator.pdfViewerEnabled && innerWidth >= 800)) return;
    e.preventDefault();
    showDocument(link, image);
  });
}
