// Booking popup: every "Book a call" opens the calendar in a dialog
(function(){
  var dlg=document.getElementById('booking');
  if(!dlg || typeof dlg.showModal!=='function') return; // no dialog support: links work as before
  var frame=dlg.querySelector('.booking-frame');
  document.querySelectorAll('[data-book]').forEach(function(a){
    a.addEventListener('click',function(e){
      e.preventDefault();
      if(!frame.src) frame.src=frame.dataset.src;
      dlg.showModal();
    });
  });
  dlg.querySelector('[data-close]').addEventListener('click',function(){ dlg.close(); });
  dlg.addEventListener('click',function(e){ if(e.target===dlg) dlg.close(); }); // click outside closes
})();

(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!('IntersectionObserver' in window)) return;
  root.classList.add('js');

  // Sections ease in once
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:0.15});
  document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

  // Proof numbers count up once
  var nums=document.querySelectorAll('[data-count]');
  function render(el,v){ el.textContent=(el.dataset.prefix||'')+v+(el.dataset.suffix||''); }
  if(!reduce){
    nums.forEach(function(el){ render(el,0); });
    var co=new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(!e.isIntersecting) return;
        co.unobserve(e.target);
        var el=e.target, end=+el.dataset.count, t0=null, dur=1200;
        function step(t){ if(!t0) t0=t; var p=Math.min((t-t0)/dur,1); var eased=1-Math.pow(1-p,3);
          render(el,Math.round(end*eased)); if(p<1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    },{threshold:0.5});
    nums.forEach(function(el){ co.observe(el); });
  }

  // Carousel dots on mobile
  document.querySelectorAll('[data-carousel]').forEach(function(track,ti){
    var items=Array.prototype.slice.call(track.children);
    var dots=document.createElement('div'); dots.className='dots';
    dots.setAttribute('aria-label','Choose a card');
    items.forEach(function(item,i){
      var b=document.createElement('button'); b.type='button';
      b.setAttribute('aria-label','Card '+(i+1)+' of '+items.length);
      b.addEventListener('click',function(){ track.scrollTo({left:item.offsetLeft-track.offsetLeft-parseFloat(getComputedStyle(track).paddingLeft),behavior:reduce?'auto':'smooth'}); });
      dots.appendChild(b);
    });
    track.after(dots);
    var bs=dots.children;
    var vo=new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if(e.intersectionRatio>0.6){ var i=items.indexOf(e.target);
        for(var k=0;k<bs.length;k++) bs[k].setAttribute('aria-current',k===i?'true':'false'); } });
    },{root:track,threshold:[0.6]});
    items.forEach(function(it){ vo.observe(it); });
    if(bs[0]) bs[0].setAttribute('aria-current','true');
  });
})();
