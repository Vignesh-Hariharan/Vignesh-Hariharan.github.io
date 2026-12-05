/* Portfolio Intelligence: opt-in GA4, controlled event vocabulary. */
(function(){
'use strict';
var ID='G-Y94KTLZ9HV',KEY='portfolio-analytics-v1',DISABLE='ga-disable-'+ID;
var blocked=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
var enabled=false,loaded=false,observer=null,seen=new Set(),choice=null;
var paths=['/','/projects/attribution/','/projects/salesforce/','/projects/fraud/','/work/retailer-launches/','/work/reporting-automation/','/work/campaign-measurement/','/work/brand-lift/','/work/operational-bi/','/work/catalog-automation/','/work/defect-prevention/'];
var raw=location.pathname.replace(/index\.html$/,'');
if(raw!=='/'&&!raw.endsWith('/'))raw+='/';
var path=paths.includes(raw)?raw:'/404.html';
var loc=location.origin+path;
var allowed={utm_source:['linkedin','indeed','workday','github','recruiter_outreach','resume','direct','glassdoor','company_careers'],utm_medium:['profile','application','referral','email','resume','social','outreach'],utm_campaign:['job_search','portfolio','recruiter_outreach']};
var clean=new URLSearchParams(),query=new URLSearchParams(location.search);
Object.keys(allowed).forEach(function(k){var v=query.get(k);if(allowed[k].includes(v))clean.set(k,v);});
if(clean.toString())loc+='?'+clean.toString();
var ref='';
try{var u=new URL(document.referrer);if(/^https?:$/.test(u.protocol))ref=u.origin+(u.origin===location.origin&&paths.includes(u.pathname)?u.pathname:'/');}catch(e){}
var type=path.startsWith('/work/')?'case_study':path.startsWith('/projects/')?'project':path==='/'?'home':'not_found';
var content=type==='case_study'||type==='project'?path.split('/')[2]:type;
var footer=document.createElement('div');footer.className='analytics-footer';
var settings=document.createElement('button');settings.type='button';settings.className='analytics-settings';settings.textContent='Analytics privacy';footer.appendChild(settings);(document.querySelector('footer .wrap')||document.body).appendChild(footer);
var panel=document.createElement('section');panel.className='analytics-panel';panel.hidden=true;panel.setAttribute('aria-label','Optional website analytics');
panel.innerHTML='<strong>Optional website analytics</strong><p>With your permission, Google Analytics measures visits and interactions to help improve this portfolio. It uses analytics cookies and processes device, approximate location and engagement information. No advertising tracking is intended. Declining will not affect the site. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy policy</a>.</p><div class="analytics-actions"><button type="button" data-consent="no">Decline</button><button type="button" data-consent="yes">Allow analytics</button></div><p class="analytics-status" role="status"></p>';
document.body.appendChild(panel);
function read(){try{return localStorage.getItem(KEY);}catch(e){return null;}}
function save(v){choice=v;try{localStorage.setItem(KEY,v);}catch(e){}}
function tag(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};}
function event(n,p){if(!enabled)return;window.gtag('event',n,Object.assign({send_to:ID,page_type:type,content_id:content,page_location:loc,page_referrer:ref},p||{}));}
function sections(){if(!('IntersectionObserver' in window)||observer)return;observer=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting&&!seen.has(e.target.id)&&enabled){seen.add(e.target.id);event('section_view',{section_id:e.target.id});observer.unobserve(e.target);}});},{threshold:0,rootMargin:'-15% 0px -50% 0px'});['experience','professional-work','projects','about','contact'].forEach(function(id){var el=document.getElementById(id);if(el&&!seen.has(id))observer.observe(el);});}
function start(){if(enabled||blocked)return;enabled=true;window[DISABLE]=false;tag();
if(!loaded){loaded=true;window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});window.gtag('js',new Date());window.gtag('config',ID,{send_page_view:false,page_location:loc,page_referrer:ref,allow_google_signals:false,allow_ad_personalization_signals:false});
var script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+ID;script.referrerPolicy='no-referrer';document.head.appendChild(script);
}else window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
event('page_view');if(type==='case_study')event('case_study_view');if(type==='project')event('project_view');sections();}
function stop(){enabled=false;window[DISABLE]=true;if(observer){observer.disconnect();observer=null;}if(loaded)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(n)){document.cookie=n+'=; Max-Age=0; path=/';document.cookie=n+'=; Max-Age=0; path=/; domain='+location.hostname;}});}
function render(){panel.querySelector('.analytics-status').textContent=blocked?'Analytics disabled by your browser privacy preference.':choice==='yes'?'Analytics is allowed. You can change this choice at any time.':choice==='no'?'Analytics is disabled.':'';panel.querySelector('[data-consent="yes"]').disabled=blocked;}
function select(v){save(v);if(v==='yes'&&!blocked)start();else stop();panel.hidden=true;render();}
window[DISABLE]=true;choice=read();if(choice==='yes'&&!blocked)start();else if(choice===null&&!blocked)panel.hidden=false;render();
settings.addEventListener('click',function(){panel.hidden=!panel.hidden;render();if(!panel.hidden)panel.querySelector('[data-consent="no"]').focus();});
panel.querySelectorAll('[data-consent]').forEach(function(b){b.addEventListener('click',function(){select(b.dataset.consent);settings.focus({preventScroll:true});});});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){panel.hidden=true;settings.focus({preventScroll:true});}});
window.addEventListener('storage',function(e){if(e.key===KEY||e.key===null){choice=read();if(choice==='yes'&&!blocked)start();else stop();panel.hidden=true;render();}});
function employer(id){return ['instacart','stackadapt','amazon'].includes(id)?id:null;}
document.addEventListener('click',function(e){if(!enabled||!e.target.closest)return;
var xp=e.target.closest('.xp-head');if(xp){var id=employer(xp.closest('.xp-item')?.id);if(id&&xp.getAttribute('aria-expanded')==='false')event('experience_expand',{employer_id:id});return;}
var open=e.target.closest('[data-open]');if(open){var emp=employer(open.dataset.open);if(emp&&!document.getElementById(emp)?.classList.contains('open'))event('experience_expand',{employer_id:emp});return;}
var demo=e.target.closest('[data-report-mode]');if(demo){var mode=demo.dataset.reportMode;if(['clean','duplicate'].includes(mode))event('demo_interaction',{demo_id:'report_validation',scenario:mode});return;}
var model=e.target.closest('.choice button');if(model){var values=[].slice.call(model.closest('.choice').querySelectorAll('button'));var i=values.indexOf(model);if(i>=0&&i<4)event('demo_interaction',{demo_id:'attribution_picker',option_index:i+1});return;}
if(e.target.closest('.copy')){event('contact_click',{contact_method:'copy_email'});return;}
var a=e.target.closest('a[href]');if(!a)return;var href=a.getAttribute('href');
if(href.startsWith('mailto:')){event('contact_click',{contact_method:'email_link'});return;}
var url;try{url=new URL(href,location.href);}catch(err){return;}
if(url.origin===location.origin&&url.pathname.endsWith('/Vignesh-Hariharan-Resume.pdf'))event('resume_click');
else if(url.hostname==='github.com')event('github_click');
else if(url.hostname==='www.linkedin.com'||url.hostname==='linkedin.com')event('linkedin_click');
else if(url.hostname==='public.tableau.com')event('tableau_click');
},true);
document.addEventListener('change',function(e){var t=e.target;if(t.matches('.theme-choice')&&['system','light','dark'].includes(t.value))event('theme_change',{theme_choice:t.value});if(t.matches('.layout-choice')&&['studio','editorial','minimal'].includes(t.value))event('layout_change',{layout_choice:t.value});});
var scrolls=new Set();window.addEventListener('scroll',function(){if(!enabled)return;var max=document.documentElement.scrollHeight-innerHeight;if(max<=0)return;var pct=100*scrollY/max;[25,50,75,90].forEach(function(n){if(pct>=n&&!scrolls.has(n)){scrolls.add(n);event('scroll_depth',{percent_scrolled:n});}});},{passive:true});
})();
