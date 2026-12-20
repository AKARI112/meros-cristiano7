(() => {
const P = window.P, CAMP = window.CAMP;
const SHOP = 'https://merosx.com/';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byK = Object.fromEntries(P.map(p => [p.k, p]));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CAT = { hoodie: 'هودي', tee: 'تيشيرت', acc: 'إكسسوار', canvas: 'لوحة كانفس' };
const COLOR = { 'أسود': '#111', 'أبيض': '#f4f1ea', 'أخضر': '#1f5e43', 'بيج كريمي': '#e6dccb', 'أسود · أخضر': 'linear-gradient(90deg,#111 50%,#1f5e43 50%)', 'كانفس': '#d9cdb6' };
const price = p => `${p.frm ? '<small>يبدأ من </small>' : ''}${p.price} <small>ر.س</small>`;
const no = Object.fromEntries(P.map((p, i) => [p.k, String(i + 1).padStart(2, '0')]));
const hero = $('#top');
const play = v => { const r = v.play(); if (r) r.catch(() => {}); };

/* intro */
const tw = $('#tw'); tw.innerHTML = [...tw.textContent].map((c, i) => `<span style="transition-delay:${120 + i * 55}ms">${c}</span>`).join('');
let isReady = false;
const ready = () => { if (isReady) return; isReady = true; document.body.classList.add('ready'); window.dispatchEvent(new Event('c7ready')); };
if (RM) setTimeout(ready, 0); else { addEventListener('load', () => setTimeout(ready, 200)); setTimeout(ready, 2400); }


/* ---------- the trailer: plays by itself, sound on when the browser allows ---------- */
const player = $('#playerTpl').content.firstElementChild.cloneNode(true);
const tr = $('#trailer', player), pSound = $('#pSound', player), pSoundT = $('#pSoundT', player), pPlay = $('#pPlay', player), pFill = $('#pFill', player), pTime = $('#pTime', player), pBar = $('#pBar', player);
const wide = matchMedia('(min-width: 99999px)'); // the film now always lives in its own section, so its own titles never sit under the page copy
const loopV = $('#heroLoop');
let userMuted = false, userPaused = false, trVisible = false;
const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function place() {
  const dest = wide.matches ? $('#heroSlot') : $('#filmBox');
  if (player.parentNode !== dest) { dest.appendChild(player); }
  document.body.classList.toggle('wide-hero', wide.matches);
  watch();
}
function soundUI() {
  const on = !tr.muted;
  pSound.setAttribute('aria-pressed', on); pSound.classList.toggle('on', on);
  pSoundT.textContent = on ? 'إيقاف الصوت' : 'شغّل الصوت';
}
async function startTrailer() {
  if (userPaused || !isReady) return;
  if (!userMuted) {
    tr.muted = false;
    try { await tr.play(); soundUI(); return; } catch (e) { /* the browser wants a tap first */ }
  }
  tr.muted = true; soundUI();
  try { await tr.play(); } catch (e) {}
}
let trIO;
function watch() {
  trIO && trIO.disconnect();
  trIO = new IntersectionObserver(([e]) => { trVisible = e.isIntersecting; trVisible ? startTrailer() : tr.pause(); }, { threshold: .45 });
  trIO.observe(player);
}
pSound.onclick = () => {
  tr.muted = !tr.muted; userMuted = tr.muted;
  if (!tr.muted && tr.paused) { userPaused = false; play(tr); }
  soundUI();
};
pPlay.onclick = () => { if (tr.paused) { userPaused = false; play(tr); } else { userPaused = true; tr.pause(); } };
tr.addEventListener('play', () => { player.classList.remove('paused'); pPlay.setAttribute('aria-label', 'إيقاف مؤقت'); });
tr.addEventListener('pause', () => { player.classList.add('paused'); pPlay.setAttribute('aria-label', 'تشغيل'); });
tr.addEventListener('timeupdate', () => { if (!tr.duration) return; pFill.style.transform = `scaleX(${tr.currentTime / tr.duration})`; pTime.textContent = `${fmt(tr.currentTime)} / ${fmt(tr.duration)}`; });
pBar.addEventListener('click', e => { const r = pBar.getBoundingClientRect(); const q = (e.clientX - r.left) / r.width; if (tr.duration) tr.currentTime = q * tr.duration; });
$('#pFull', player).onclick = () => { const f = player.requestFullscreen || player.webkitRequestFullscreen; if (document.fullscreenElement) document.exitFullscreen(); else if (f) f.call(player); else if (tr.webkitEnterFullscreen) tr.webkitEnterFullscreen(); };
tr.addEventListener('click', () => pPlay.click());
// first tap anywhere on the page turns the sound on, unless they muted it themselves
const firstTap = e => {
  if (e.target.closest('.p-ui')) return;
  removeEventListener('pointerdown', firstTap, true);
  if (!userMuted && trVisible && tr.muted) { tr.muted = false; soundUI(); play(tr); }
};
addEventListener('pointerdown', firstTap, true);
wide.addEventListener('change', place);
place();
addEventListener('c7ready', () => { trVisible && startTrailer(); if (!RM && !matchMedia('(min-width: 900px)').matches) { loopV.addEventListener('playing', () => loopV.classList.add('on'), { once: true }); play(loopV); } });
new IntersectionObserver(([e]) => { if (!isReady || RM || matchMedia('(min-width: 900px)').matches) return; e.isIntersecting ? play(loopV) : loopV.pause(); }).observe(hero);


/* on wide screens the copy steps aside after a few seconds so the film plays clean; any movement brings it back */
let cleanT = 0;
const wake = () => { hero.classList.remove('clean'); clearTimeout(cleanT); cleanT = setTimeout(() => { if (wide.matches && !tr.paused && scrollY < 80) hero.classList.add('clean'); }, 5200); };
['pointermove', 'touchstart', 'keydown'].forEach(ev => hero.addEventListener(ev, wake, { passive: true }));
addEventListener('scroll', () => { if (scrollY > 80) hero.classList.remove('clean'); }, { passive: true });
tr.addEventListener('play', wake); tr.addEventListener('pause', () => hero.classList.remove('clean'));

/* ---------- the 1000-goal machine ---------- */
const MILES = [
  ['0001', 'أكتوبر 2002', 'سبورتنغ لشبونة ضد موريرينسي', 'هدفان في أول مباراة احترافية له.'],
  ['0100', 'يناير 2008', 'مانشستر يونايتد ضد توتنهام', 'من ركلة جزاء.'],
  ['0400', 'يناير 2014', 'ريال مدريد ضد سيلتا فيغو', 'أهداه لروح الأسطورة أوزيبيو.'],
  ['0500', 'سبتمبر 2015', 'ريال مدريد ضد مالمو', 'دوري أبطال أوروبا.'],
  ['0600', 'يونيو 2017', 'ريال مدريد ضد يوفنتوس', 'نهائي دوري الأبطال، الفوز 4-1 واللقب.'],
  ['0700', 'أكتوبر 2019', 'البرتغال ضد أوكرانيا', 'بقميص المنتخب.'],
  ['0800', 'ديسمبر 2021', 'مانشستر يونايتد ضد آرسنال', 'الفوز 3-2، وأول لاعب يصل إلى 800 هدف رسمي.'],
  ['0900', '5 سبتمبر 2024', 'البرتغال ضد كرواتيا', 'دوري الأمم الأوروبية، وأول لاعب يصل إلى 900.'],
  ['0950', '24 أكتوبر 2025', 'النصر ضد الحزم', 'الدوري السعودي.'],
  ['0972', '21 مايو 2026', 'النصر ضد ضمك', 'ثنائية في ليلة أول لقب دوري سعودي له مع النصر.'],
  ['0974', '23 يونيو 2026', 'البرتغال ضد أوزبكستان', 'أول لاعب يسجّل في ست نسخ من كأس العالم.'],
  ['0976', '2 يوليو 2026', 'البرتغال ضد كرواتيا', 'أول أهدافه في الأدوار الإقصائية لكأس العالم.'],
  ['0991', '16 ديسمبر 2026', 'النصر 4-2 الفيحاء', 'الهدفان 990 و991، وبقيت تسعة أهداف.']];
$('#plList').innerHTML = MILES.map(([n, d, m, t]) => `<li><b dir="ltr">${n}</b><div><span class="d">${d}</span><span class="m">${m}</span><span class="t">${t}</span></div></li>`).join('');
const plWrap = $('#plaqueWrap'), plaque = $('#plaque'), machineEl = $('#machine');
let M = null;
function showPlaque() {
  plWrap.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => plWrap.classList.add('out')));
  setTimeout(() => { plaque.focus({ preventScroll: true }); plWrap.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); }, RM ? 0 : 650);
}
function hidePlaque() {
  plWrap.classList.remove('out');
  setTimeout(() => { plWrap.hidden = true; }, RM ? 0 : 700);
  M && M.retract();
  machineEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
}
$('#plClose').onclick = hidePlaque;
$('#mPress').onclick = () => { if (M) { M.plaqueOut ? showPlaque() : M.press(); } else showPlaque(); };
const loadMachine = async () => {
  try {
    const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('no webgl');
    await document.fonts.ready;
    const [mod, svg] = await Promise.all([import('./js/machine.js'), fetch('img/cr7-mark.svg').then(r => r.text())]);
    M = mod.mountMachine(machineEl, { count: 991, markSVG: svg, onPlaque: showPlaque, onAgain: showPlaque, onLost: () => { machineEl.classList.remove('live'); machineEl.classList.add('flat'); } });
    machineEl.classList.add('live');
  } catch (e) { machineEl.classList.add('flat'); if (/debug/.test(location.search)) { const d = document.createElement('p'); d.className = 'm-err'; d.textContent = 'machine: ' + (e && (e.stack || e.message) || e); machineEl.appendChild(d); } }
};
const mIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mIO.disconnect(); loadMachine(); } }, { rootMargin: '600px 0px' });
mIO.observe(machineEl);

/* ---------- 1000 legacy pieces ---------- */
const LEGK = ['mil', 'monolith', 'tallies', 'edicao'];
const LEGTAG = { mil: '1000 · MIL GOLOS', monolith: '7 · MONOLITH', tallies: '0999 → 1000', edicao: 'EDIÇÃO Nº 1000' };
const LEGLINE = {
  mil: 'الرقم الذي ينتظره العالم، مطبوع كبيراً على ظهر هودي أسود ثقيل.',
  monolith: 'الرقم 7 كنصب تذكاري، والإرث كله في قطعة واحدة.',
  tallies: 'ألف خط يدوي، يُعدّ كما تُعدّ الأيام حتى الهدف الأخير.',
  edicao: 'العدد التاريخي على الجدار، كانفس بدون إطار بعدة مقاسات.' };
$('#lgTrack').innerHTML = LEGK.map((k, i) => { const p = byK[k]; return `<article class="lg-card" data-k="${k}">
  <div class="lg-media">${p.imgs.map(([src, alt], j) => `<img ${i > 0 ? 'loading="lazy"' : ''} decoding="async" src="${src}" alt="${esc(p.name + ' · ' + alt)}" class="${j ? '' : 'on'}">`).join('')}
  <span class="lg-no" dir="ltr">0${i + 1} / 04</span>${p.imgs.length > 1 ? `<span class="lg-dots">${p.imgs.map((_, j) => `<i class="${j ? '' : 'on'}"></i>`).join('')}</span>` : ''}</div>
  <div class="lg-info"><span class="lg-tag" dir="ltr">${LEGTAG[k]}</span><h3>${esc(p.name)}</h3><p>${LEGLINE[k]}</p>
  <div class="lg-row"><span class="pr">${price(p)}</span><span class="lg-acts"><button type="button" class="btn ghost sm" data-open="${k}">التفاصيل</button><a class="btn sm" href="${SHOP}${p.url}">اطلبها</a></span></div></div></article>`; }).join('');
$('#lgTrack').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openSheet(b.dataset.open); else { const m = e.target.closest('.lg-media'); if (m) openSheet(m.closest('.lg-card').dataset.k); } });
// slow crossfade between each piece's photos while on screen
const lgIO = new IntersectionObserver(es => es.forEach(e => { e.target._on = e.isIntersecting; }), { threshold: .3 });
$$('.lg-card').forEach(c => lgIO.observe(c));
if (!RM) setInterval(() => $$('.lg-card').forEach(c => {
  if (!c._on) return; const ims = $$('.lg-media img', c); if (ims.length < 2) return;
  const i = ims.findIndex(x => x.classList.contains('on')), n = (i + 1) % ims.length;
  ims[i].classList.remove('on'); ims[n].classList.add('on');
  $$('.lg-dots i', c).forEach((d, j) => d.classList.toggle('on', j === n));
}), 3600);
// pinned sideways scroll on wide screens
const lg = $('#legacy'), pin = $('#lgPin'), track = $('#lgTrack'), prog = $('#lgProg');
const pinMQ = matchMedia('(min-width: 900px)');
function sizeLegacy() {
  if (!pinMQ.matches || RM) { lg.style.height = ''; track.style.transform = ''; return; }
  const extra = track.scrollWidth - innerWidth;
  lg.style.height = `calc(${pin.offsetHeight + Math.max(0, extra)}px + 40vh)`;
  moveLegacy();
}
function moveLegacy() {
  if (!pinMQ.matches || RM) return;
  const r = lg.getBoundingClientRect(), extra = Math.max(0, track.scrollWidth - innerWidth);
  const total = lg.offsetHeight - innerHeight; const q = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
  track.style.transform = `translate3d(${q * extra}px,0,0)`;
  prog.style.transform = `scaleX(${q})`;
}
addEventListener('scroll', () => requestAnimationFrame(moveLegacy), { passive: true });
addEventListener('resize', sizeLegacy); pinMQ.addEventListener('change', sizeLegacy);
addEventListener('load', sizeLegacy); sizeLegacy();

/* header + dock */
const hd = $('#hd'), dock = $('#dock');
const onS = () => { hd.classList.toggle('solid', scrollY > 40); dock.classList.toggle('show', scrollY > hero.offsetHeight * .8 && (innerHeight + scrollY) < document.body.scrollHeight - 160); };
addEventListener('scroll', onS, { passive: true }); onS();

/* marquee */
const w = 'MADEIRA <b>✦</b> LISBOA <b>✦</b> MANCHESTER <b>✦</b> MADRID <b>✦</b> TURIN <b>✦</b> RIYADH <b>✦</b> <em>1000 GOALS</em> <b>✦</b> SIUUU <b>✦</b> OBRIGADO 7 <b>✦</b> MEROS <b>✦</b> ';
$('#mq').innerHTML = `<span>${w.repeat(2)}</span><span>${w.repeat(2)}</span>`;

/* viewer: trailer (with sound) + stills */
const viewer = $('#viewer'), vStage = $('#vStage'), vCap = $('#vCap');
let vList = [], vI = 0;
const vShow = n => {
  vI = (n + vList.length) % vList.length; const it = vList[vI];
  vStage.innerHTML = '';
  viewer.classList.toggle('wide', !!it.video);
  if (it.video) { const v = document.createElement('video'); v.src = it.video; v.poster = it.poster || ''; v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); vStage.appendChild(v); play(v); }
  else vStage.innerHTML = `<img src="${it.src}" alt="${esc(it.t)}">`;
  vCap.textContent = it.t + (it.k ? '  ·  عرض القطعة' : '');
  vCap.onclick = e => { e.preventDefault(); if (it.k) { viewer.close(); openSheet(it.k); } };
  $('#vPrev').hidden = $('#vNext').hidden = vList.length < 2;
};
const openViewer = (list, n) => { vList = list; viewer.showModal(); vShow(n); };
viewer.addEventListener('close', () => { vStage.innerHTML = ''; });
$('#vNext').onclick = () => vShow(vI + 1); $('#vPrev').onclick = () => vShow(vI - 1);
let tx = 0; viewer.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
viewer.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (vList.length > 1 && Math.abs(dx) > 50 && !e.target.closest('video')) vShow(vI + (dx > 0 ? 1 : -1)); });
viewer.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vShow(vI + 1); if (e.key === 'ArrowRight') vShow(vI - 1); });

/* lookbook */
$('#mosaic').innerHTML = CAMP.map(([src, t, s], n) => `<button type="button" class="rv" data-n="${n}"><img loading="lazy" decoding="async" src="${src}" alt="${esc(t + ' · ' + s)}"><figcaption><b><i>${String(n + 1).padStart(2, '0')}</i>${esc(t)}</b><small>${esc(s)}</small></figcaption></button>`).join('');
const campList = CAMP.map(([src, t, s, k]) => ({ src, t: t + ' · ' + s, k }));
$('#mosaic').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openViewer(campList, +b.dataset.n); });

/* pieces grid + filter */
const grid = $('#grid');
const LEG = ['monolith', 'mil', 'tallies', 'edicao'];
const REST = P.filter(p => !LEG.includes(p.k));
grid.innerHTML = REST.map(p => `<button type="button" class="card rv" data-k="${p.k}" data-cat="${p.cat}" aria-label="${esc(p.name)}">
  <div class="ph"><span class="no">${no[p.k]} / ${P.length}</span>
  <img loading="lazy" decoding="async" src="${p.imgs[0][0]}" alt="${esc(p.name + ' · ' + p.imgs[0][1])}">${p.imgs[1] ? `<img loading="lazy" decoding="async" src="${p.imgs[1][0]}" alt="">` : ''}</div>
  <h3>${esc(p.name)}</h3><div class="en">${esc(p.en)}</div>
  <div class="row"><span class="pr">${price(p)}</span><span class="go"><i class="dot" style="background:${COLOR[p.color] || '#888'}"></i>التفاصيل</span></div></button>`).join('');
const CATS = [['all', 'الكل'], ['hoodie', 'الهودي'], ['tee', 'التيشيرتات'], ['acc', 'الإكسسوارات']];
$('#chips').innerHTML = CATS.map(([c, t], i) => `<button type="button" class="chip" role="tab" data-c="${c}" aria-selected="${i === 0}">${t}<small>${c === 'all' ? REST.length : REST.filter(p => p.cat === c).length}</small></button>`).join('');
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip').forEach(x => x.setAttribute('aria-selected', x === b));
  $$('.card', grid).forEach(c => { c.hidden = !(b.dataset.c === 'all' || c.dataset.cat === b.dataset.c); if (!c.hidden) c.classList.add('in'); });
});
grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openSheet(c.dataset.k); });

/* product sheet */
const sheet = $('#sheet'), sheetIn = $('#sheetIn');
function openSheet(k) {
  const p = byK[k]; if (!p) return;
  const m = p.imgs;
  sheetIn.innerHTML = `<div class="gal"><div class="track">${m.map(([src, alt]) => `<img loading="lazy" src="${src}" alt="${esc(p.name + ' · ' + alt)}">`).join('')}</div>
    ${m.length > 1 ? `<div class="dots">${m.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><button type="button" class="gb p" aria-label="السابق">›</button><button type="button" class="gb n" aria-label="التالي">‹</button>` : ''}</div>
    <div class="info"><span class="k">CRISTIANO 7 · ${no[k]} / ${P.length} · ${CAT[p.cat]}</span><h3>${esc(p.name)}</h3><div class="en">${esc(p.en)}</div>
    <div class="pr">${price(p)}</div><p>${esc(p.d)}</p>
    <div class="facts"><div><small>اللون</small><b><i class="dot" style="background:${COLOR[p.color] || '#888'}"></i>${esc(p.color)}</b></div><div><small>${p.cat === 'canvas' ? 'المقاسات (سم)' : 'المقاس'}</small><b dir="ltr">${esc(p.size)}</b></div></div>
    <div class="acts"><a class="btn" href="${SHOP}${p.url}">اطلبها من متجر ميروس</a><button type="button" class="btn ghost" id="shareBtn">مشاركة</button></div>
    <span class="note">الدفع والشحن من متجر ميروس على سلة، مع توصيل لكل مدن السعودية.</span></div>`;
  const track = $('.track', sheetIn), dots = $$('.dots i', sheetIn);
  const sync = () => { const n = Math.round(Math.abs(track.scrollLeft) / track.clientWidth); dots.forEach((d, i) => d.classList.toggle('on', i === n)); };
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  const go = d => track.scrollBy({ left: -d * track.clientWidth, behavior: RM ? 'auto' : 'smooth' });
  const bn = $('.gb.n', sheetIn), bp = $('.gb.p', sheetIn); if (bn) { bn.onclick = () => go(1); bp.onclick = () => go(-1); }
  $('#shareBtn').onclick = async () => {
    const url = `${location.origin}/#piece-${k}`;
    try { if (navigator.share) await navigator.share({ title: p.name + ' — CRISTIANO 7', url }); else { await navigator.clipboard.writeText(url); $('#shareBtn').textContent = 'نُسخ الرابط'; } } catch (e) {}
  };
  if (!sheet.open) sheet.showModal();
  history.replaceState(null, '', '#piece-' + k);
}
sheet.addEventListener('close', () => { sheetIn.innerHTML = ''; if (location.hash.startsWith('#piece-')) history.replaceState(null, '', location.pathname); });
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
const fromHash = () => { const m = location.hash.match(/^#piece-(\w+)/); if (m && byK[m[1]]) openSheet(m[1]); };
addEventListener('hashchange', fromHash); fromHash();

/* journey */
const STOPS = [
  ['01', 'MADEIRA · FUNCHAL', 'الجزيرة التي بدأ منها كل شيء، بخريطتها وإحداثياتها.', ['onde', 'aqui']],
  ['02', 'LISBOA', 'بلاط أزرق، وفادو، وأروقة بيليم.', ['azulejo', 'fado', 'monolith', 'pad']],
  ['03', 'TORINO · 2.38M', 'القفزة الأسطورية بخط واحد ونقطة حمراء.', ['torino']],
  ['04', '0999 → 1000', 'العدّاد الذي وصل إلى الألف، على الصدر والظهر والجدار.', ['tallies', 'mil', 'edicao']],
  ['05', 'O CAPITÃO', 'الشارة، والاحتفال، والشكر في النهاية.', ['capitao', 'siuuu', 'goat', 'cap', 'obrigado']]];
$('#stops').innerHTML = STOPS.map(([n, h, t, ks]) => `<li class="stop rv"><span class="n">Nº ${n}</span><div><h3>${h}</h3><p>${t}</p></div><div class="th">${ks.map(k => `<button type="button" data-k="${k}" aria-label="${esc(byK[k].name)}"><img loading="lazy" src="${byK[k].imgs[0][0]}" alt=""></button>`).join('')}</div></li>`).join('');
$('#stops').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) openSheet(b.dataset.k); });

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -40px' });
$$('.rv').forEach((el, n) => { el.style.transitionDelay = (n % 4) * 80 + 'ms'; io.observe(el); });
})();
