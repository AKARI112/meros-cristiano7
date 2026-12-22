/* MEROS page transition (Dec 22): a MEROS petal in the moving gradient while a new page opens */
(function(){if(window.__mxTr)return;window.__mxTr=1;var D=document;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var P="M-9.87-99.18C-11.26-96.28-11.61-94.05-13.4-91.25C-17.33-85.1-23.1-80.08-26.26-73.76C-30.9-64.48-30.19-49.24-24.2-40.94C-20.53-35.86-13.58-30.88-8.16-27.76C-1.79-36.84 2.87-44.69 11.21-52.62L11.21-99.24L-9.87-99.18Z";
var M="url(\"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='-34 -103 49 79'><path d='"+P+"'/></svg>")+"\")";
var css=".mx-tr{position:fixed;inset:0;z-index:2147482990;display:grid;place-items:center;background:rgba(11,11,12,.9);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .16s ease,visibility 0s linear .16s}"+
".mx-tr.in{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .14s ease}"+
".mx-tr.out{opacity:0;visibility:hidden;transition:opacity .45s cubic-bezier(.4,0,.2,1),visibility 0s linear .45s}"+
".mx-tr i{display:block;width:44px;height:71px;-webkit-mask:"+M+" center/contain no-repeat;mask:"+M+" center/contain no-repeat;background:linear-gradient(135deg,#86D8EA,#B6F0E3 25%,#B7A3F0 50%,#F2B8DC 75%,#86D8EA);background-size:300% 300%;transform-origin:50% 100%;transform:rotate(-38deg) scale(.6);opacity:0}"+
".mx-tr.in i{animation:mxTrIn .55s cubic-bezier(.22,1,.36,1) forwards,mxTrFlow 1.6s linear infinite,mxTrSway 2.4s ease-in-out .55s infinite alternate}"+
".mx-tr.out i{animation:mxTrOut .45s cubic-bezier(.4,0,.2,1) forwards,mxTrFlow 1.6s linear infinite}"+
"@keyframes mxTrIn{to{opacity:1;transform:rotate(0) scale(1)}}@keyframes mxTrOut{from{opacity:1;transform:rotate(0) scale(1)}to{opacity:0;transform:rotate(14deg) scale(1.18)}}"+
"@keyframes mxTrFlow{from{background-position:0% 50%}to{background-position:300% 50%}}@keyframes mxTrSway{from{transform:rotate(0) scale(1)}to{transform:rotate(-7deg) scale(1.04)}}"+
"@media(prefers-reduced-motion:reduce){.mx-tr i,.mx-tr.in i,.mx-tr.out i{animation:none;opacity:1;transform:none}}";
var st=D.createElement('style');st.textContent=css;(D.head||D.documentElement).appendChild(st);
var el=null,t0=0,timer=0,from='';
function ensure(){if(el&&D.body.contains(el))return el;el=D.createElement('div');el.className='mx-tr';el.setAttribute('aria-hidden','true');el.innerHTML='<i></i>';D.body.appendChild(el);return el;}
function ready(){var m=D.getElementById('main-content');if(!m)return false;if(location.pathname===from)return false;var tx=(m.innerText||'').replace(/\s+/g,'').length;var im=m.querySelector('img');return tx>60||(im&&im.complete&&im.naturalWidth>0);}
function hide(){clearInterval(timer);timer=0;if(!el)return;el.classList.remove('in');el.classList.add('out');}
function show(prev){if(!D.body)return;from=prev;ensure();el.classList.remove('out');void el.offsetWidth;el.classList.add('in');t0=Date.now();clearInterval(timer);
timer=setInterval(function(){var dt=Date.now()-t0;if((dt>650&&ready())||dt>3000)hide();},60);}
window.__mxTrShow=show;
var P0=history.pushState;history.pushState=function(){var b=location.pathname;var r=P0.apply(this,arguments);if(location.pathname!==b&&!RM){show(b);}return r;};
window.addEventListener('popstate',function(){hide();});
window.addEventListener('pageshow',function(){hide();});
})();
/* end MEROS page transition */
