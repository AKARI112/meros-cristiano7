/* MEROS canvas rail auto-scroll (Dec 22): «مجموعات اللوحات» moves right to left in a loop, pauses on touch or hover */
(function(){if(window.__mxRail)return;window.__mxRail=1;
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
function setup(r){if(r.__mxAuto)return;var kids=[].slice.call(r.children).filter(function(k){return !k.classList.contains('mx-clone');});if(kids.length<3)return;r.__mxAuto=1;
kids.forEach(function(k){var c=k.cloneNode(true);c.classList.add('mx-clone');c.setAttribute('aria-hidden','true');c.setAttribute('tabindex','-1');r.appendChild(c);});
r.style.scrollSnapType='none';r.style.scrollBehavior='auto';
var first=kids[0],clone=r.children[kids.length],W=0,pos=0,hover=false,until=0,vis=true,last=0;
function measure(){W=Math.abs(first.getBoundingClientRect().left-clone.getBoundingClientRect().left);}
measure();pos=-W;r.scrollLeft=pos;
window.addEventListener('resize',function(){var f=W?(pos/W):-1;measure();pos=f*W;});
function hold(ms){until=performance.now()+(ms||3000);}
r.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse')hover=true;});
r.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){hover=false;pos=r.scrollLeft;}});
['touchstart','pointerdown','wheel','keydown'].forEach(function(ev){r.addEventListener(ev,function(){hold(3200);},{passive:true});});
r.addEventListener('scroll',function(){if(hover||performance.now()<until)pos=r.scrollLeft;},{passive:true});
if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;}).observe(r);
function tick(t){if(!document.documentElement.contains(r))return;var dt=last?Math.min(t-last,120):16;last=t;
if(vis&&!hover&&t>=until&&W>0&&!document.hidden){pos+=(innerWidth<700?26:36)*dt/1000;if(pos>=0)pos-=W;r.scrollLeft=pos;}
requestAnimationFrame(tick);}
requestAnimationFrame(tick);}
function scan(){var rs=document.querySelectorAll('.mc38 .mcrail');for(var i=0;i<rs.length;i++)setup(rs[i]);}
scan();setInterval(scan,1500);
})();
/* end MEROS canvas rail auto-scroll */
