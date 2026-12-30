(function(){
 var $=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
 var auditBanner=document.createElement('div');
 auditBanner.id='audit-banner';auditBanner.setAttribute('role','region');auditBanner.setAttribute('aria-label','Complimentary website audit');
 auditBanner.innerHTML='<span class="audit-banner-mark" aria-hidden="true">✦</span><span class="audit-banner-message">Complimentary Website Audit</span><a class="audit-banner-cta" href="contact.html">Request an audit <span aria-hidden="true">→</span></a>';
 document.body.insertBefore(auditBanner,document.body.firstChild);
 var bar=document.getElementById('progress'),hd=document.querySelector('header.site'),top=document.getElementById('top');
 function onScroll(){var h=document.documentElement,max=h.scrollHeight-h.clientHeight,y=h.scrollTop||document.body.scrollTop;
  bar.style.width=(max>0?y/max*100:0)+'%';hd.classList.toggle('small',y>20);top.classList.toggle('show',y>500)}
 addEventListener('scroll',onScroll,{passive:true});onScroll();
 top.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})});
 // scroll reveal (plays on scroll down and again on scroll up)
 var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('in',e.isIntersecting)})},{threshold:.12});
 $('.rv').forEach(function(e,i){e.style.transitionDelay=(i%3)*90+'ms';io.observe(e)});
 // counters
 var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target,t=+el.dataset.n,s=0;
  (function st(){s+=Math.ceil(t/45);if(s>t)s=t;el.textContent=s+(el.dataset.s||'');if(s<t)requestAnimationFrame(st)})();co.unobserve(el)})},{threshold:.6});
 $('[data-n]').forEach(function(e){co.observe(e)});
 // cursor effects: soft spotlight inside cards + gentle hero mesh drift (native cursor is kept)
 $('.card').forEach(function(c){c.addEventListener('mousemove',function(e){var q=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-q.left)+'px');c.style.setProperty('--my',(e.clientY-q.top)+'px')})});
 var hero=document.querySelector('.hero');
 if(hero)hero.addEventListener('mousemove',function(e){var q=hero.getBoundingClientRect(),x=(e.clientX-q.left)/q.width-.5,y=(e.clientY-q.top)/q.height-.5;
  $('.mesh').forEach(function(m,i){var k=i?-50:50;m.style.translate=(x*k)+'px '+(y*k)+'px'})});
 // Subtle marketing-themed cursor particles, also emitted during page scrolling.
 var reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reducedMotion){
  var canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),particles=[],marketingLabels=['ADS','AI','↗','✉','♥','◎','SEO','CTR','📈','📱'];
  canvas.id='marketing-particles';canvas.setAttribute('aria-hidden','true');
  document.body.insertBefore(canvas,document.body.firstChild);
  if(ctx){
   var canvasWidth=0,canvasHeight=0,lastFrame=0,frameId=0;
   function resizeParticles(){
    var ratio=Math.min(window.devicePixelRatio||1,2);
    canvasWidth=window.innerWidth;canvasHeight=window.innerHeight;
    canvas.width=Math.round(canvasWidth*ratio);canvas.height=Math.round(canvasHeight*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    var count=Math.max(16,Math.min(42,Math.round(canvasWidth/34)));
    particles=[];
    for(var i=0;i<count;i++)particles.push({
     x:Math.random()*canvasWidth,y:Math.random()*canvasHeight,
     vx:(Math.random()-.5)*.22,vy:(Math.random()-.5)*.22,
     radius:1+Math.random()*1.5,label:i%6===0?marketingLabels[Math.floor(Math.random()*marketingLabels.length)]:null
    });
   }
   function drawParticles(time){
    if(document.hidden){frameId=0;return}
    var elapsed=Math.min(time-lastFrame||16,40);lastFrame=time;
    ctx.clearRect(0,0,canvasWidth,canvasHeight);
    var color=getComputedStyle(document.body).getPropertyValue('--blue').trim()||'#6d4aff';
    for(var p=0;p<particles.length;p++){
     var particle=particles[p];
     particle.x+=particle.vx*elapsed;particle.y+=particle.vy*elapsed;
     if(particle.x<0)particle.x=canvasWidth;
     if(particle.x>canvasWidth)particle.x=0;
     if(particle.y<0)particle.y=canvasHeight;
     if(particle.y>canvasHeight)particle.y=0;
     for(var q=p+1;q<particles.length;q++){
      var other=particles[q],dx=particle.x-other.x,dy=particle.y-other.y,distance=Math.sqrt(dx*dx+dy*dy);
      if(distance<130){
       ctx.globalAlpha=(1-distance/130)*.22;ctx.strokeStyle=color;ctx.lineWidth=1;
       ctx.beginPath();ctx.moveTo(particle.x,particle.y);ctx.lineTo(other.x,other.y);ctx.stroke();
      }
     }
     ctx.globalAlpha=.6;ctx.fillStyle=color;ctx.beginPath();
     ctx.arc(particle.x,particle.y,particle.radius,0,Math.PI*2);ctx.fill();
     if(particle.label){
      ctx.globalAlpha=.48;ctx.font='600 10px Inter, sans-serif';ctx.fillText(particle.label,particle.x+6,particle.y-5);
     }
    }
    ctx.globalAlpha=1;frameId=requestAnimationFrame(drawParticles);
   }
   resizeParticles();
   frameId=requestAnimationFrame(drawParticles);
   addEventListener('resize',resizeParticles,{passive:true});
   document.addEventListener('visibilitychange',function(){
    if(document.hidden){if(frameId)cancelAnimationFrame(frameId);frameId=0}
    else if(!frameId){lastFrame=0;frameId=requestAnimationFrame(drawParticles)}
   });
  }
 }
 if(!reducedMotion){
  var particleSets={
   light:['📣','🤖','📈','✉','📱','📸','ADS','AI','↗','SEO','CTR','💬'],
   dark:['🤖','📊','📈','✉','📱','📸','ADS','AI','↗','✦','💬','♥'],
   ocean:['🤖','📊','📈','✉','📱','📸','ADS','AI','≈','↗','💬','◎'],
   emerald:['📣','🤖','📈','✉','📱','📸','ADS','AI','♧','↗','💬','♥'],
   sunset:['📣','🤖','📈','✉','📱','📸','ADS','AI','✺','↗','💬','◎']
  },activeParticles=[],lastParticleAt=0,lastScrollParticleAt=0,lastPointer=null;
  function addParticle(x,y){
   var now=performance.now();
   if(now-lastParticleAt<48)return;
   lastParticleAt=now;
   var theme=document.body.dataset.theme||'light',items=particleSets[theme]||particleSets.light;
   var particle=document.createElement('span');
   particle.className='cursor-particle';particle.setAttribute('aria-hidden','true');
   particle.textContent=items[Math.floor(Math.random()*items.length)];
   particle.style.left=x+'px';particle.style.top=y+'px';
   particle.style.setProperty('--particle-drift-x',(Math.random()*48-24)+'px');
   particle.style.setProperty('--particle-drift-y',(-28-Math.random()*38)+'px');
   document.body.appendChild(particle);activeParticles.push(particle);
   if(activeParticles.length>18)activeParticles.shift().remove();
   particle.addEventListener('animationend',function(){particle.remove();var i=activeParticles.indexOf(particle);if(i!==-1)activeParticles.splice(i,1)},{once:true});
  }
  document.addEventListener('pointermove',function(e){
   if(e.pointerType==='touch')return;
   lastPointer={x:e.clientX,y:e.clientY};addParticle(e.clientX,e.clientY);
  },{passive:true});
  addEventListener('scroll',function(){
   var now=performance.now();
   if(lastPointer&&now-lastScrollParticleAt>90){lastScrollParticleAt=now;addParticle(lastPointer.x,lastPointer.y)}
  },{passive:true});
 }

 // Site-wide theme selector; the selected theme is saved in this browser.
 var themeSelect=document.getElementById('theme-select');
 if(themeSelect){
  var themes=['light','dark','ocean','emerald','sunset'];
  var savedTheme='light';
  try{savedTheme=localStorage.getItem('dms-theme')||'light'}catch(e){}
  if(themes.indexOf(savedTheme)===-1)savedTheme='light';
  function applyTheme(theme){
   if(themes.indexOf(theme)===-1)theme='light';
   document.body.classList.remove('dark-theme','ocean-theme','emerald-theme','sunset-theme');
   if(theme!=='light')document.body.classList.add(theme+'-theme');
   document.body.dataset.theme=theme;
   themeSelect.value=theme;
   document.documentElement.dataset.theme=theme;
   themeSelect.setAttribute('aria-label','Website theme: '+themeSelect.options[themeSelect.selectedIndex].text);
  }
  applyTheme(savedTheme);
  themeSelect.addEventListener('change',function(){
   applyTheme(themeSelect.value);
   try{localStorage.setItem('dms-theme',themeSelect.value)}catch(e){}
  });
 }
 // mobile menu
 var b=document.querySelector('.burger'),n=document.querySelector('nav');
 var serviceItem=document.querySelector('.has-sub'),serviceToggle=serviceItem&&serviceItem.querySelector('.services-toggle');
 b.addEventListener('click',function(){
  var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);
  if(!o&&serviceToggle){serviceItem.classList.remove('open');serviceToggle.setAttribute('aria-expanded','false')}
 });
 if(serviceToggle)serviceToggle.addEventListener('click',function(){
  var o=serviceItem.classList.toggle('open');serviceToggle.setAttribute('aria-expanded',o);
 });
 // contact form: emailed to the business inbox + saved on the server as a backup
 var f=document.getElementById('cf');
 if(f)f.addEventListener('submit',function(e){e.preventDefault();
  var ok=document.getElementById('ok'),bad=document.getElementById('bad'),btn=f.querySelector('button'),d={};
  new FormData(f).forEach(function(v,k){d[k]=v});if(d._honey)return;delete d._honey;
  d._subject='New website enquiry from '+(d.name||'a visitor');d._template='table';d._captcha='false';
  btn.disabled=true;btn.textContent='Sending...';ok.style.display=bad.style.display='none';
  var hdr={'Content-Type':'application/json',Accept:'application/json'};
  var p1=fetch('https://formsubmit.co/ajax/digimarketingsolutions16@gmail.com',{method:'POST',headers:hdr,body:JSON.stringify(d)}).then(function(r){return r.json()}).then(function(j){return String(j.success)==='true'}).catch(function(){return false});
  var p2=fetch('/api/contact',{method:'POST',headers:hdr,body:JSON.stringify(d)}).then(function(r){return r.ok}).catch(function(){return false});
  Promise.all([p1,p2]).then(function(a){if(a[0]||a[1]){f.reset();ok.style.display='block'}else bad.style.display='block';btn.disabled=false;btn.textContent='Send message'});
 });
 // show the welcome offer once per tab, after time on page or meaningful scroll
 var offerKey='dms_offer_seen_v1',offerSeen=false;
 try{offerSeen=sessionStorage.getItem(offerKey)==='1'}catch(e){}
 if(!offerSeen){
  var offer=document.createElement('div'),offerTimer,previousFocus;
  offer.className='offer-overlay';
  offer.innerHTML='<section class="offer-dialog" role="dialog" aria-modal="true" aria-labelledby="offer-title" aria-describedby="offer-description" tabindex="-1">'+
   '<button class="offer-close" type="button" aria-label="Close offer">×</button>'+
   '<div class="offer-visual"><img src="assets/marketing-growth.svg" alt="Digital marketing growth chart"><span class="offer-visual-tag">SMARTER DIGITAL GROWTH</span><div class="offer-metric"><b>More reach.</b><span>Better leads. Real growth.</span></div></div>'+
   '<div class="offer-content"><span class="offer-eyebrow">A little welcome bonus</span><h2 id="offer-title">Let’s grow your business.</h2><p id="offer-description">Get <strong>5% off</strong> your digital marketing service and a free growth consultation with our team.</p>'+
   '<div class="offer-code"><span>Your welcome code</span><strong>GROW5</strong></div>'+
   '<a class="offer-claim" href="contact.html">Claim your 5% discount <span aria-hidden="true">→</span></a>'+
   '<div class="offer-contact"><a class="offer-whatsapp" href="https://wa.me/916281312546?text=Hi%2C%20I%27d%20like%20to%20claim%20the%205%25%20discount%20with%20code%20GROW5" target="_blank" rel="noopener">💬 WhatsApp us</a><a class="offer-call" href="tel:+916281312546">📞 Call us</a></div>'+
   '<small class="offer-note">Mention code GROW5 when you get in touch.</small></div></section>';
  document.body.appendChild(offer);
  var dialog=offer.querySelector('.offer-dialog'),closeButton=offer.querySelector('.offer-close');
  function closeOffer(){
   offer.classList.remove('is-open');document.body.classList.remove('offer-open');
   document.removeEventListener('keydown',offerKeydown);
   if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();
  }
  function offerKeydown(e){
   if(e.key==='Escape'){closeOffer();return}
   if(e.key!=='Tab')return;
   var focusable=dialog.querySelectorAll('a[href],button:not([disabled])'),first=focusable[0],last=focusable[focusable.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  }
  function showOffer(){
   if(offerSeen)return;
   offerSeen=true;
   try{sessionStorage.setItem(offerKey,'1')}catch(e){}
   clearTimeout(offerTimer);previousFocus=document.activeElement;
   document.body.classList.add('offer-open');offer.classList.add('is-open');
   closeButton.focus();document.addEventListener('keydown',offerKeydown);
  }
  closeButton.addEventListener('click',closeOffer);
  offer.addEventListener('click',function(e){if(e.target===offer)closeOffer()});
  offerTimer=setTimeout(showOffer,12000);
  addEventListener('scroll',function(){
   var max=document.documentElement.scrollHeight-window.innerHeight;
   if(max>0&&(window.scrollY||document.documentElement.scrollTop)/max>=.35)showOffer();
  },{passive:true});
 }
})();
