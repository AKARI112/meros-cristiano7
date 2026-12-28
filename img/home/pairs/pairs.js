/* MEROS art pairs (Dec 28): auto movement for home section "لوحتان على جدار واحد" (.mwall). Delete this block to undo. */
(function(){
  var WAIT=6000,MOVE=1500,REST=9000;
  function rgb(h){h=h.trim().slice(1);return[0,2,4].map(function(i){return parseInt(h.substr(i,2),16)})}
  function init(s){
    if(s.dataset.ok)return;s.dataset.ok=1;
    var row=s.querySelector('.mw-row'),S=[].slice.call(s.querySelectorAll('.mw-s')),n=S.length,dots=s.querySelector('.mw-dots'),tg=s.querySelector('.tg');
    var col=S.map(function(x){return rgb(x.style.getPropertyValue('--c'))}),ink=S.map(function(x){return x.style.getPropertyValue('--k')});
    var cur=0,timer=0,raf=0,seen=false,hold=false,paused=matchMedia('(prefers-reduced-motion:reduce)').matches,quiet=0,auto=false,vw=innerWidth;
    s.classList.add('on');
    S.forEach(function(x,i){var b=document.createElement('button');b.type='button';b.innerHTML='<i></i>';b.setAttribute('aria-label',x.querySelector('h3').textContent);b.onclick=function(){go(i)};dots.appendChild(b)});
    function width(){return row.scrollWidth/n||1}
    function pos(){return Math.max(0,Math.min(n-1,-row.scrollLeft/width()))}
    function paint(){
      var p=pos(),a=Math.floor(p),b=Math.min(n-1,a+1),t=p-a;t=t*t*(3-2*t);
      s.style.setProperty('--c','rgb('+col[a].map(function(v,i){return Math.round(v+(col[b][i]-v)*t)}).join(',')+')');
      var i=Math.round(p);s.style.setProperty('--k',ink[i]);
      if(i!==cur||!dots.querySelector('.now')){cur=i;[].forEach.call(dots.children,function(d,j){d.classList.toggle('now',j===i);if(j===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')});near(i)}
    }
    function near(i){if(s.dataset.near)(i?[i,i+1,i+2]:[0,1]).forEach(function(j){j%=n;[].forEach.call(S[j].querySelectorAll('img[loading]'),function(m){m.removeAttribute('loading')})})}
    function stop(){if(raf){cancelAnimationFrame(raf);raf=0;row.style.scrollSnapType='';auto=false}}
    function slide(to,ms){
      stop();var from=row.scrollLeft,t0=0;row.style.scrollSnapType='none';
      raf=requestAnimationFrame(function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;row.scrollLeft=from+(to-from)*e;
        if(k<1)raf=requestAnimationFrame(f);else{raf=0;auto=false;row.style.scrollSnapType='';paint();sync()}});
    }
    function go(i,own){
      i=(i+n)%n;var far=Math.abs(i-cur)>1,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
      if(!own)quiet=Date.now()+REST;
      if(calm||far){stop();var set=function(){row.style.scrollSnapType='none';row.scrollLeft=-i*width();row.style.scrollSnapType='';paint();row.style.opacity=1;sync()};
        if(calm)set();else{row.style.transition='opacity .45s';row.style.opacity=0;setTimeout(set,460)}return}
      slide(-i*width(),own?MOVE:900);auto=!!own;
    }
    function sync(){
      clearTimeout(timer);if(paused||hold||!seen||document.hidden)return;
      timer=setTimeout(function(){go(cur+1,true)},Math.max(WAIT,quiet-Date.now()));
    }
    row.addEventListener('scroll',paint,{passive:true});
    row.addEventListener('touchstart',function(){stop();hold=true;sync()},{passive:true});
    ['touchend','touchcancel'].forEach(function(e){row.addEventListener(e,function(ev){if(ev.touches&&ev.touches.length)return;hold=false;quiet=Date.now()+REST;sync()},{passive:true})});
    row.addEventListener('wheel',function(e){if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){stop();quiet=Date.now()+REST;sync()}},{passive:true});
    row.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){hold=true;if(auto&&raf)slide(-Math.round(pos())*width(),500);sync()}});
    row.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hold=false;sync()}});
    s.addEventListener('focusin',function(e){if(e.target.matches(':focus-visible')){hold=true;sync()}});
    s.addEventListener('focusout',function(){hold=false;sync()});
    function lab(){s.classList.toggle('halted',paused);tg.setAttribute('aria-label',paused?'تشغيل الحركة':'إيقاف الحركة')}
    tg.onclick=function(){paused=!paused;quiet=0;lab();sync()};
    s.querySelector('.nx').onclick=function(){go(cur+1)};s.querySelector('.pv').onclick=function(){go(cur-1)};
    new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;sync()},{threshold:.35}).observe(s);
    new IntersectionObserver(function(e,o){if(e[e.length-1].isIntersecting){s.dataset.near=1;near(cur);o.disconnect()}},{rootMargin:'800px 0px'}).observe(s);
    document.addEventListener('visibilitychange',sync);
    addEventListener('resize',function(){if(innerWidth===vw)return;vw=innerWidth;var i=cur;stop();row.scrollLeft=-i*width();paint();sync()});
    lab();paint();sync();
  }
  function scan(){[].forEach.call(document.querySelectorAll('.mwall'),init)}
  scan();new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
})();
/* end MEROS art pairs */
