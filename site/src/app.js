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
const play = v => { const r = v.play(); if (r) r.catch(() => {}); };

/* intro */
const tw = $('#tw'); tw.innerHTML = [...tw.textContent].map((c, i) => `<span style="transition-delay:${120 + i * 55}ms">${c}</span>`).join('');
let isReady = false;
const ready = () => { if (isReady) return; isReady = true; document.body.classList.add('ready'); startLoop(); };
if (RM) setTimeout(ready, 0); else { addEventListener('load', () => setTimeout(ready, 200)); setTimeout(ready, 2400); }

/* hero loop */
const hero = $('#top'), loop = $('#heroLoop');
function startLoop() {
  if (RM) return;
  setTimeout(() => { loop.addEventListener('playing', () => loop.classList.add('on'), { once: true }); play(loop); }, 900);
}
new IntersectionObserver(([e]) => { if (!isReady || RM) return; e.isIntersecting ? play(loop) : loop.pause(); }).observe(hero);

/* header + dock */
const hd = $('#hd'), dock = $('#dock');
const onS = () => { hd.classList.toggle('solid', scrollY > 40); dock.classList.toggle('show', scrollY > hero.offsetHeight * .8 && (innerHeight + scrollY) < document.body.scrollHeight - 160); };
addEventListener('scroll', onS, { passive: true }); onS();

/* marquee */
const w = 'MADEIRA <b>✦</b> LISBOA <b>✦</b> MANCHESTER <b>✦</b> MADRID <b>✦</b> TURIN <b>✦</b> RIYADH <b>✦</b> <em>1000 GOALS</em> <b>✦</b> SIUUU <b>✦</b> OBRIGADO 7 <b>✦</b> MEROS <b>✦</b> ';
$('#mq').innerHTML = `<span>${w.repeat(2)}</span><span>${w.repeat(2)}</span>`;

/* numbers */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const b = e.target, to = +b.dataset.to, dec = +(b.dataset.dec || 0), suf = b.dataset.suf || '', t0 = performance.now(), D = RM ? 0 : 1800;
  const step = t => { const q = D ? Math.min(1, (t - t0) / D) : 1, v = to * (1 - Math.pow(1 - q, 4)); b.textContent = v.toFixed(dec) + suf; if (q < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: .6 });
$$('.num b').forEach(b => cio.observe(b));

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
viewer.addEventListener('close', () => { vStage.innerHTML = ''; prev && inView && play(prev); });
$('#vNext').onclick = () => vShow(vI + 1); $('#vPrev').onclick = () => vShow(vI - 1);
let tx = 0; viewer.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
viewer.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (vList.length > 1 && Math.abs(dx) > 50 && !e.target.closest('video')) vShow(vI + (dx > 0 ? 1 : -1)); });
viewer.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vShow(vI + 1); if (e.key === 'ArrowRight') vShow(vI - 1); });

/* cinema: muted preview while on screen, full trailer with sound on tap */
const prev = $('#trailerPrev'); let inView = false;
new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (RM) return; inView && !viewer.open ? play(prev) : prev.pause(); }, { threshold: .35 }).observe($('#screen'));
$$('[data-trailer]').forEach(b => b.addEventListener('click', () => { prev.pause(); openViewer([{ video: 'video/trailer_16x9.mp4', poster: 'img/c01.webp', t: 'تريلر CRISTIANO 7 · 116 BPM' }], 0); }));

/* lookbook */
$('#mosaic').innerHTML = CAMP.map(([src, t, s], n) => `<button type="button" class="rv" data-n="${n}"><img loading="lazy" decoding="async" src="${src}" alt="${esc(t + ' · ' + s)}"><figcaption><b><i>${String(n + 1).padStart(2, '0')}</i>${esc(t)}</b><small>${esc(s)}</small></figcaption></button>`).join('');
const campList = CAMP.map(([src, t, s, k]) => ({ src, t: t + ' · ' + s, k }));
$('#mosaic').addEventListener('click', e => { const b = e.target.closest('button'); if (b) openViewer(campList, +b.dataset.n); });

/* pieces grid + filter */
const grid = $('#grid');
grid.innerHTML = P.map(p => `<button type="button" class="card rv" data-k="${p.k}" data-cat="${p.cat}" aria-label="${esc(p.name)}">
  <div class="ph"><span class="no">${no[p.k]} / ${P.length}</span>
  <img loading="lazy" decoding="async" src="${p.imgs[0][0]}" alt="${esc(p.name + ' · ' + p.imgs[0][1])}">${p.imgs[1] ? `<img loading="lazy" decoding="async" src="${p.imgs[1][0]}" alt="">` : ''}</div>
  <h3>${esc(p.name)}</h3><div class="en">${esc(p.en)}</div>
  <div class="row"><span class="pr">${price(p)}</span><span class="go"><i class="dot" style="background:${COLOR[p.color] || '#888'}"></i>التفاصيل</span></div></button>`).join('');
const CATS = [['all', 'الكل'], ['hoodie', 'الهوديات'], ['tee', 'التيشيرتات'], ['acc', 'الإكسسوارات'], ['canvas', 'اللوحة']];
$('#chips').innerHTML = CATS.map(([c, t], i) => `<button type="button" class="chip" role="tab" data-c="${c}" aria-selected="${i === 0}">${t}<small>${c === 'all' ? P.length : P.filter(p => p.cat === c).length}</small></button>`).join('');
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
