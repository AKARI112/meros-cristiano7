(() => {
const P = window.P, CAMP = window.CAMP;
const SHOP = 'https://merosx.com/';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const byK = Object.fromEntries(P.map(p => [p.k, p]));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CAT = { hoodie: 'هودي', tee: 'تيشيرت', acc: 'إكسسوار', canvas: 'لوحة كانفس بإطار', poster: 'بوستر بإطار' };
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


/* ---------- the hero: the silent 9:16 film, then the new pieces in a slow slideshow, then the film again ---------- */
const loopV = $('#heroLoop'), show = $('#hxShow');
const NEWP = P.filter(p => p.nw);
const SLIDES = NEWP.map(p => ({ k: p.k, src: p.imgs[0][0], name: p.name.replace(/^[^—]+—\s*/, ''), price: `${p.frm ? 'يبدأ من ' : ''}${p.price} ر.س` }));
show.innerHTML = SLIDES.map((sl, i) => `<img alt="" decoding="async" data-src="${sl.src}">`).join('');
const sImgs = $$('img', show);
let showing = false, sI = 0, sT = 0, heroVis = true;
const SLIDE_MS = 3200;
const warm = i => { const im = sImgs[i]; if (im && !im.src) im.src = im.dataset.src; };
function slide(i) {
  sI = i; warm(i); warm((i + 1) % sImgs.length);
  sImgs.forEach((im, j) => {
    const was = im.classList.contains('on');
    im.classList.toggle('on', j === i);
    if (was && j !== i) { im.classList.add('out'); setTimeout(() => im.classList.remove('out'), 1500); }
  });
}
function startShow() {
  if (!SLIDES.length) { play(loopV); return; }
  showing = true; hero.classList.add('show-new'); slide(0);
  clearTimeout(sT); sT = setTimeout(function next() {
    if (!heroVis) { sT = setTimeout(next, 600); return; }
    if (sI + 1 < SLIDES.length) { slide(sI + 1); sT = setTimeout(next, SLIDE_MS); }
    else endShow();
  }, SLIDE_MS);
}
function endShow() {
  showing = false; hero.classList.remove('show-new'); clearTimeout(sT);
  loopV.currentTime = 0; play(loopV);
}
loopV.addEventListener('ended', startShow);
warm(0);
addEventListener('c7ready', () => {
  setTimeout(() => sImgs.forEach((_, i) => warm(i)), 3500);
  if (RM) { startShow(); return; }
  loopV.addEventListener('playing', () => loopV.classList.add('on'), { once: true });
  play(loopV);
  // if the browser won't autoplay the film, go straight to the new pieces
  setTimeout(() => { if (loopV.paused && !showing) startShow(); }, 2500);
});
new IntersectionObserver(es => { const e = es[es.length - 1]; heroVis = e.isIntersecting; if (!isReady || RM || showing) return; e.isIntersecting ? play(loopV) : loopV.pause(); }).observe(hero);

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
  ['0992', '23 ديسمبر 2026', 'النصر 3-1 الأهلي', 'من ركلة جزاء في نهائي كأس السوبر السعودي، وبقيت ثمانية أهداف.']];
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

/* share the plaque as a picture: MEROS, the road to 1000, a few pieces, and the invitation to order */
const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
function cover(g, im, x, y, w, h, fy = .4) { const r = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / r, sh = h / r; g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) * fy, sw, sh, x, y, w, h); }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// three pieces of the collection for each share, a different set every time, always with at least one tee
function sharePieces() {
  const pool = P.map(p => ({ cat: p.cat, src: p.imgs[0][0].startsWith('img/') ? p.imgs[0][0] : p.imgs[0][2] })).filter(x => x.src && x.src.startsWith('img/') && x.cat !== 'acc');
  const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tees = sh(pool.filter(x => x.cat === 'tee')), rest = sh(pool.filter(x => x.cat !== 'tee'));
  const pick = [tees[0], ...sh([...tees.slice(1), ...rest]).slice(0, 2)].filter(Boolean);
  return sh(pick).map(x => x.src);
}
async function plaqueImage() {
  await document.fonts.ready;
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const [logo, a, b, d, mark] = await Promise.all(['img/meros.png', ...sharePieces(), 'img/cr7-mark.svg'].map(loadImg));
  g.fillStyle = '#08090a'; g.fillRect(0, 0, W, H);
  // three pieces across the top
  const ph = 430, gw = (W - 80 - 24) / 3;
  [a, b, d].forEach((im, i) => { g.save(); rrect(g, 40 + i * (gw + 12), 40, gw, ph, 22); g.clip(); cover(g, im, 40 + i * (gw + 12), 40, gw, ph); g.restore(); });
  const fade = g.createLinearGradient(0, 300, 0, 520); fade.addColorStop(0, 'rgba(8,9,10,0)'); fade.addColorStop(1, '#08090a'); g.fillStyle = fade; g.fillRect(0, 300, W, 220);
  // the brass plaque
  const px = 70, py = 400, pw = W - 140, phh = 640;
  const brass = g.createLinearGradient(px, py, px + pw, py + phh); brass.addColorStop(0, '#e9cf98'); brass.addColorStop(.35, '#c9a46a'); brass.addColorStop(.7, '#9c7a43'); brass.addColorStop(1, '#d9b980');
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 30; rrect(g, px, py, pw, phh, 26); g.fillStyle = brass; g.fill(); g.restore();
  g.strokeStyle = 'rgba(60,40,15,.55)'; g.lineWidth = 3; rrect(g, px + 18, py + 18, pw - 36, phh - 36, 16); g.stroke();
  [[px + 36, py + 36], [px + pw - 36, py + 36], [px + 36, py + phh - 36], [px + pw - 36, py + phh - 36]].forEach(([x, y]) => { const sg = g.createRadialGradient(x - 3, y - 3, 1, x, y, 11); sg.addColorStop(0, '#fff2cf'); sg.addColorStop(1, '#6d5228'); g.fillStyle = sg; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,25,8,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + 6, y); g.stroke(); });
  const ink = '#2b1d0b';
  g.textAlign = 'center'; g.fillStyle = ink;
  g.font = '600 26px LamaX'; if ('letterSpacing' in g) g.letterSpacing = '8px'; g.fillText('MEROS · EDIÇÃO Nº 7', W / 2, py + 92);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.font = '800 88px LamaX'; g.fillText('0001 → 0992', W / 2, py + 200);
  g.direction = 'rtl'; g.font = '500 40px Lama'; g.fillText('سجلّ الطريق إلى الألف', W / 2, py + 266);
  const rows = [['0001', 'أكتوبر 2002 · سبورتنغ لشبونة'], ['0600', 'يونيو 2017 · نهائي دوري الأبطال'], ['0900', 'سبتمبر 2024 · البرتغال ضد كرواتيا'], ['0992', 'ديسمبر 2026 · نهائي السوبر السعودي']];
  g.strokeStyle = 'rgba(43,29,11,.35)'; g.lineWidth = 2;
  rows.forEach(([n, t], i) => { const y = py + 352 + i * 58; g.beginPath(); g.moveTo(px + 80, y - 40); g.lineTo(px + pw - 80, y - 40); g.stroke(); g.textAlign = 'right'; g.direction = 'rtl'; g.font = '500 31px Lama'; g.fillText(t, px + pw - 90, y); g.textAlign = 'left'; g.direction = 'ltr'; g.font = '800 34px LamaX'; g.fillText(n, px + 90, y); });
  g.textAlign = 'center'; g.direction = 'rtl'; g.font = '500 34px Lama'; g.fillText('بقيت ثمانية أهداف على الألف', W / 2, py + phh - 50);
  // the invitation
  g.fillStyle = '#f3eee5'; g.direction = 'rtl'; g.font = '500 52px Lama'; g.fillText('سارع بطلب تيشيرت الألف هدف', W / 2, 1120);
  g.fillStyle = '#e2c48f'; g.font = '500 36px Lama'; g.fillText('كولكشن كريستيانو حصرياً من ميروس · merosx.com', W / 2, 1176);
  g.direction = 'ltr';
  const lh = 44, lw = lh * logo.naturalWidth / logo.naturalHeight; g.drawImage(logo, 70, 1270 - lh / 2, lw, lh);
  g.fillStyle = '#a7a199'; g.textAlign = 'right'; g.font = '600 26px LamaX'; g.fillText('cristiano.merosx.com', W - 70, 1280);
  const mh = 78, mw = mh * 1140 / 1320; g.globalAlpha = .9; g.drawImage(mark, W / 2 - mw / 2, 1228, mw, mh); g.globalAlpha = 1;
  return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
}
window.__plaqueImage = plaqueImage;

/* the machine as a video: the press, the drums, the plaque sliding out, then the plaque card with the invitation to order */
const vidBtn = $('#plVideo'), vidLab = vidBtn.lastChild, vidLabel0 = vidLab.textContent;
let vidFile = null;
const pickMime = () => (window.MediaRecorder ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) : null);
if (!pickMime() || !HTMLCanvasElement.prototype.captureStream) vidBtn.hidden = true;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function machineVideo(onTick, mode = {}) {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  await document.fonts.ready;
  const [cardBlob, logo] = await Promise.all([mode.card ? mode.card() : plaqueImage(), loadImg('img/meros.png')]);
  const card = await loadImg(URL.createObjectURL(cardBlob));
  const mime = pickMime();
  const stream = c.captureStream(30);
  const au = M.audioStream(); if (au) au.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 9e6 });
  const chunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const done = new Promise(r => { rec.onstop = r; });
  // frame for the machine part
  const bg = g.createRadialGradient(W / 2, H * .52, 40, W / 2, H * .52, H * .7); bg.addColorStop(0, '#2a2216'); bg.addColorStop(.55, '#101011'); bg.addColorStop(1, '#070708');
  const drawMachine = src => {
    g.globalAlpha = 1; g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.textAlign = 'center'; g.fillStyle = '#c9a46a'; g.font = '600 26px LamaX'; if ('letterSpacing' in g) g.letterSpacing = '8px'; g.fillText(mode.title || 'CRISTIANO 7 · ROAD TO 1000', W / 2, 120);
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    const gr = g.createLinearGradient(0, 150, 0, 300); gr.addColorStop(0, '#fff3d8'); gr.addColorStop(.5, '#e2c48f'); gr.addColorStop(1, '#9c7a43'); g.fillStyle = gr; g.font = '800 150px LamaX';
    if (mode.big) { g.font = '800 112px LamaX'; g.fillText(mode.big, W / 2, 270); if (mode.sub) { g.direction = 'rtl'; g.fillStyle = '#a7a199'; g.font = '500 34px Lama'; g.fillText(mode.sub, W / 2, 318, W - 120); g.direction = 'ltr'; } }
    else { g.fillText('992', W / 2 - 70, 290); g.fillStyle = '#a7a199'; g.font = '800 54px LamaX'; g.textAlign = 'left'; g.fillText('/1000', W / 2 + 90, 290); g.textAlign = 'center'; }
    // the live machine, fitted into the middle
    const sw = mode.wide ? src.width : Math.min(src.width, src.height * 1.15), sx = (src.width - sw) / 2;
    const bw = W - 40, bh = 860, r = Math.min(bw / sw, bh / src.height), w = sw * r, h = src.height * r;
    g.drawImage(src, sx, 0, sw, src.height, (W - w) / 2, 320 + (bh - h) / 2, w, h);
    const lh = 40, lw = lh * logo.naturalWidth / logo.naturalHeight; g.drawImage(logo, W / 2 - lw / 2, H - 120, lw, lh);
    g.fillStyle = '#a7a199'; g.font = '600 22px LamaX'; g.fillText('cristiano.merosx.com', W / 2, H - 50);
  };
  let last = null;
  M.record(src => { drawMachine(src); last = src; });
  await wait(250);
  rec.start(250);
  const t0 = performance.now(), total = 9800, tick = setInterval(() => onTick && onTick(Math.min(1, (performance.now() - t0) / total)), 200);
  await wait(700);
  await (mode.replay ? mode.replay() : M.replay());
  await wait(1300);
  // hand over to the plaque card: crossfade, then a slow settle
  const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(c, 0, 0);
  M.record(null);
  await new Promise(res => {
    const s = performance.now(), dur = 3600;
    (function step(now) {
      const q = Math.min(1, (now - s) / dur), f = Math.min(1, q / .18), z = 1.06 - .06 * (1 - Math.pow(1 - q, 3));
      g.globalAlpha = 1; g.drawImage(snap, 0, 0);
      g.globalAlpha = f; g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(card, -W / 2, -H / 2, W, H); g.restore(); g.globalAlpha = 1;
      q < 1 ? requestAnimationFrame(step) : res();
    })(s);
  });
  await wait(300);
  rec.stop(); await done; clearInterval(tick); au && au.stop(); stream.getTracks().forEach(t => t.stop());
  URL.revokeObjectURL(card.src);
  const type = mime.split(';')[0], ext = type === 'video/mp4' ? 'mp4' : 'webm';
  return new File(chunks, `meros-cristiano7-machine.${ext}`, { type });
}
function saveFile(file) {
  const link = document.createElement('a'); link.href = URL.createObjectURL(file); link.download = file.name; link.style.display = 'none'; document.body.appendChild(link); link.click();
  setTimeout(() => { URL.revokeObjectURL(link.href); link.parentNode && link.parentNode.removeChild(link); }, 4000);
}
vidBtn.onclick = async () => {
  if (vidBtn.disabled) return;
  if (vidFile) {
    // second tap: share it (a fresh tap is what the share sheet needs), or save it where sharing files isn't offered
    const text = 'آلة الألف هدف: 992 حتى الآن. سارع بشراء كولكشن كريستيانو 7 من متجر ميروس https://cristiano.merosx.com/';
    try { if (navigator.canShare && navigator.canShare({ files: [vidFile] })) { await navigator.share({ files: [vidFile], title: 'CRISTIANO 7 · MEROS', text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    saveFile(vidFile); vidLab.textContent = 'حُفظ الفيديو'; setTimeout(() => { vidLab.textContent = 'شارك الفيديو'; }, 2400); return;
  }
  if (!M) return;
  vidBtn.disabled = true; vidBtn.classList.add('rec'); vidLab.textContent = 'يُصوَّر الفيديو…';
  machineEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  try {
    vidFile = await machineVideo(q => { vidBtn.style.setProperty('--q', q); });
    vidLab.textContent = 'شارك الفيديو'; vidBtn.classList.add('ready');
    if (!(navigator.canShare && navigator.canShare({ files: [vidFile] }))) { saveFile(vidFile); vidLab.textContent = 'حُفظ الفيديو · احفظه مرة ثانية'; }
  } catch (e) { vidLab.textContent = vidLabel0; if (/debug/.test(location.search)) console.error('video', e); M && M.record(null); }
  vidBtn.disabled = false; vidBtn.classList.remove('rec');
};
window.__machineVideo = machineVideo;

$('#plShare').onclick = async () => {
  const btn = $('#plShare'), lab = btn.lastChild, label = lab.textContent; btn.disabled = true; lab.textContent = 'يُجهَّز اللوح…';
  const url = 'https://cristiano.merosx.com/', text = 'الطريق إلى الألف: 992 هدفاً حتى الآن. سارع بشراء كولكشن كريستيانو 7 من متجر ميروس';
  try {
    const blob = await plaqueImage(); const file = new File([blob], 'meros-cristiano7-0992.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'CRISTIANO 7 · MEROS', text: text + ' ' + url });
    else {
      const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = file.name; link.style.display = 'none'; document.body.appendChild(link); link.click();
      setTimeout(() => { URL.revokeObjectURL(link.href); link.parentNode && link.parentNode.removeChild(link); }, 4000);
      lab.textContent = 'حُفظت الصورة'; setTimeout(() => { lab.textContent = label; }, 2400); btn.disabled = false; return;
    }
  } catch (e) {}
  btn.disabled = false; lab.textContent = label;
};


/* ---------- his goal on your birthday: the wing on the machine, the result card, and its share picture ---------- */
const MON_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const TEAM = { spo: ['سبورتنغ لشبونة', 'SPORTING CP'], mu: ['مانشستر يونايتد', 'MAN UNITED'], rm: ['ريال مدريد', 'REAL MADRID'], juv: ['يوفنتوس', 'JUVENTUS'], nas: ['النصر', 'AL NASSR'], por: ['البرتغال', 'PORTUGAL'] };
let GOALS = null;
const loadGoals = () => GOALS ? Promise.resolve(GOALS) : import('./js/goals.js').then(m => (GOALS = m.default));
const dayWords = d => d === 1 ? 'بيوم واحد' : d === 2 ? 'بيومين' : d <= 10 ? `بـ${d} أيام` : `بـ${d} يوماً`;
const timesWords = k => k === 1 ? 'مرة واحدة' : k === 2 ? 'مرتين' : k <= 10 ? `${k} مرات` : `${k} مرة`;
function findBirthday(day, month) {
  const G = GOALS, doy = (m, d) => Math.round((Date.UTC(2024, m - 1, d) - Date.UTC(2024, 0, 1)) / 864e5);
  const byDoy = new Map();
  G.forEach((g, i) => { const m = Math.floor(g[0] / 100) % 100, d = g[0] % 100, k = doy(m, d); if (!byDoy.has(k)) byDoy.set(k, []); byDoy.get(k).push(i); });
  const t = doy(month, day);
  let dist = 0, dir = '', list = byDoy.get(t);
  for (let k = 1; !list && k <= 183; k++) {
    if (byDoy.has((t + k) % 366)) { list = byDoy.get((t + k) % 366); dist = k; dir = 'after'; }
    else if (byDoy.has((t - k + 366) % 366)) { list = byDoy.get((t - k + 366) % 366); dist = k; dir = 'before'; }
  }
  // the days he scored on that date, one entry per match
  const matches = [];
  list.forEach(i => { const g = G[i], last = matches[matches.length - 1]; if (last && last.date === g[0]) { last.ords.push(i + 1); } else matches.push({ date: g[0], team: g[1], opp: g[2], comp: g[3], score: g[4], ords: [i + 1] }); });
  // the one the machine shows: the match with the most goals, then the most recent
  const pick = matches.slice().sort((a, b) => b.ords.length - a.ords.length || b.date - a.date)[0];
  const y = Math.floor(pick.date / 1e4), m = Math.floor(pick.date / 100) % 100, d = pick.date % 100;
  const ord = pick.ords.length > 1 ? `${String(pick.ords[0]).padStart(4, '0')}–${String(pick.ords[pick.ords.length - 1]).padStart(4, '0')}` : String(pick.ords[0]).padStart(4, '0');
  const n = pick.ords.length, sc = pick.score.replace('-', '–');
  const note = dist === 0
    ? (matches.length > 1 ? `سجّل في يوم ميلادك ${timesWords(matches.length)} عبر مسيرته.` : 'سجّل في يوم ميلادك تماماً.')
    : `لم يسجّل في ${day} ${MON_AR[month - 1]} في أي سنة، وأقرب هدف إلى يوم ميلادك جاء ${dir === 'after' ? 'بعده' : 'قبله'} ${dayWords(dist)}.`;
  const plaqueNote = dist === 0 ? (n > 1 ? `${n === 2 ? 'هدفان' : n + ' أهداف'} في يوم ميلادك` : 'هدف في يوم ميلادك') : `أقرب هدف: ${dir === 'after' ? 'بعد' : 'قبل'} يوم ميلادك ${dayWords(dist)}`;
  return {
    day, month, year: y, m, d, dist, dir, pick, matches, ord, n, note,
    plaque: [
      ['MEROS · O TEU DIA · ' + String(day).padStart(2, '0') + '/' + String(month).padStart(2, '0'), 56, 130, 600, 16, '#4a3416'],
      [`${String(d).padStart(2, '0')} · ${String(m).padStart(2, '0')} · ${y}`, 190, 340, 800, 8, '#2c1f0e'],
      [`${TEAM[pick.team][1]}  ${sc}  ${pick.opp.toUpperCase()}`, 80, 540, 700, 4, '#2c1f0e'],
      [`${pick.comp.toUpperCase()}  ·  ${n > 1 ? 'GOLOS' : 'GOLO'} Nº ${ord}`, 50, 660, 600, 6, '#4a3416'],
      [plaqueNote, 78, 840, 600, 0, '#3a2a14', 'Lama']]
  };
}
const bdCard = $('#bdCard'), bdBtn = $('#bdBtn'), bdHint = $('#bdHint');
let bdLast = null;
// one product family per result, picked at random and kept for the card, the picture, the video, the post and the X preview
const BD_V = {
  t: { line: 'سارع بطلب تيشيرتات الـ1000 هدف', tw: 'سارع بطلب تيشيرتات الـ1000 هدف من كولكشن CRISTIANO 7، حصرياً لدى ميروس.', imgs: ['img/t1.webp', 'img/v3/07_B1_turin_arcade.jpg', 'img/v3/08_B1_lisbon_courtyard.jpg'] },
  h: { line: 'سارع بطلب هوديات الـ1000 هدف', tw: 'سارع بطلب هوديات الـ1000 هدف من كولكشن CRISTIANO 7، حصرياً لدى ميروس.', imgs: ['img/v4-hd/16.webp', 'img/v3/06_B1_stadium_tunnel.jpg', 'img/v4-hd/8.webp'] },
  p: { line: 'سارع بطلب هودي كريستيانو الفاخر', tw: 'سارع بطلب هودي كريستيانو الفاخر من كولكشن CRISTIANO 7، حصرياً لدى ميروس.', imgs: ['img/goat1.webp', 'img/goat2.webp', 'img/goat3.webp'] }
};
const bdQ = new URLSearchParams(location.search), bdForce = /^(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.test(bdQ.get('bd') || '') ? bdQ.get('bd') : null;
let bdForceV = BD_V[bdQ.get('v')] ? bdQ.get('v') : null;
function bdVariant(r) { r.v = bdForceV || ['t', 'h', 'p'][Math.floor(Math.random() * 3)]; bdForceV = null; return r; }
const pad2 = n => String(n).padStart(2, '0');
function bdSlots(r) { const V = BD_V[r.v || 't']; return r.day % 2 && r.v !== 'p' ? ['img/cap2.webp', V.imgs[0], 'img/mp3.webp'] : [V.imgs[1], V.imgs[0], V.imgs[2]]; }
function drawSlot(g, im, src, x, y, w, h) { cover(g, im, x, y, w, h, src === 'img/cap2.webp' ? .45 : .3); }
function bdCode(r) { return pad2(r.month) + pad2(r.day) + '-' + r.v; }
function bdXText(r) {
  return `هدف كريستيانو في يوم ميلادي (${r.day} ${MON_AR[r.month - 1]}): \u2066${pad2(r.d)}·${pad2(r.m)}·${r.year}\u2069
اكتشف هدفه في يوم ميلادك عبر آلة الألف هدف من @MerosFrame
${BD_V[r.v].tw}`;
}
function bdLink(r) { return 'https://cristiano.merosx.com/d/' + bdCode(r) + '/'; }
function bdXUrl(r) {
  return 'https://x.com/intent/post?text=' + encodeURIComponent(bdXText(r)) + '&url=' + encodeURIComponent(bdLink(r));
}
// after the card: a short note that the counter is now open
const bdToast = $('#bdToast'); let toastT = 0;
function bdToastShow() { bdToast.hidden = false; requestAnimationFrame(() => bdToast.classList.add('in')); clearTimeout(toastT); toastT = setTimeout(bdToastHide, 9000); }
function bdToastHide() { bdToast.classList.remove('in'); setTimeout(() => { bdToast.hidden = true; }, 400); }
bdToast.onclick = () => { bdToastHide(); bdClose(); setTimeout(() => { const b = $('#mPress'); b.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); b.classList.add('nudge'); setTimeout(() => b.classList.remove('nudge'), 1600); }, 300); };
function bdRender(r) {
  const p = r.pick, others = r.matches.filter(x => x !== p).slice(0, 5);
  bdCard.innerHTML = `
    <div class="bd-top"><span class="bd-k">هدفه في يوم ميلادك · ${r.day} ${MON_AR[r.month - 1]}</span><span class="bd-src">المصادر: Transfermarkt · Wikipedia · messivsronaldo.app</span></div>
    <h3 class="bd-date" dir="ltr">${String(r.d).padStart(2, '0')} · ${String(r.m).padStart(2, '0')} · ${r.year}</h3>
    <p class="bd-match">${TEAM[p.team][0]} <b dir="ltr">${esc(p.score.replace('-', '–'))}</b> <bdi>${esc(p.opp)}</bdi></p>
    <p class="bd-comp"><bdi>${esc(p.comp)}</bdi> · ${r.n === 1 ? `الهدف رقم <bdi dir="ltr">${r.ord}</bdi>` : r.n === 2 ? `الهدفان <bdi dir="ltr">${String(p.ords[0]).padStart(4, '0')}</bdi> و<bdi dir="ltr">${String(p.ords[1]).padStart(4, '0')}</bdi>` : `الأهداف من <bdi dir="ltr">${String(p.ords[0]).padStart(4, '0')}</bdi> إلى <bdi dir="ltr">${String(p.ords[p.ords.length - 1]).padStart(4, '0')}</bdi>`} في مسيرته</p>
    <p class="bd-note${r.dist ? ' near' : ''}">${r.note}</p>
    ${others.length ? `<p class="bd-also">${r.dist ? 'وفي اليوم نفسه سجّل أيضاً:' : 'ومن أهدافه الأخرى في يوم ميلادك:'}</p><ul class="bd-more">${others.map(o => `<li><b dir="ltr">${Math.floor(o.date / 1e4)}</b><span>${TEAM[o.team][0]} <bdi dir="ltr">${esc(o.score.replace('-', '–'))}</bdi> <bdi>${esc(o.opp)}</bdi>${o.ords.length > 1 ? ` · ${o.ords.length === 2 ? 'هدفان' : o.ords.length + ' أهداف'}` : ''}</span></li>`).join('')}</ul>` : ''}
    <div class="bd-acts"><a class="bd-act bd-xbtn" id="bdX" target="_blank" rel="noopener" href="${bdXUrl(r)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.9 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.4 4.7H5.6z" style="fill:currentColor;stroke:none"/></svg>شارك على إكس</a><button type="button" class="bd-act" id="bdShare"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/></svg>شارك بطاقة يوم ميلادك</button></div>
    <div class="bd-acts2"><button type="button" class="bd-link2" id="bdAgain">جرّب تاريخاً آخر</button><span aria-hidden="true">·</span><button type="button" class="bd-link2" id="bdBack">افتح سجلّ الألف هدف</button></div>`;
  bdCard.hidden = false; requestAnimationFrame(() => bdCard.classList.add('in'));
  setTimeout(bdToastShow, RM ? 200 : 1400);
  machineEl.classList.add('bd-done'); bdHint.hidden = true;
  $('#bdShare').onclick = () => shOpen(r); $('#bdBack').onclick = () => bdToast.onclick(); $('#bdAgain').onclick = () => { machineEl.classList.remove('bd-done'); bdToastHide(); machineEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); };
  setTimeout(() => bdCard.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }), RM ? 0 : 400);
}
// the first time the wing opens: game-style callouts, lines that draw out from each control to a label set away from the machine
let coStop = null;
function bdGuide() {
  let seen = false; try { seen = localStorage.getItem('c7-bd-guide2') === '1'; } catch (e) {}
  if (seen || !M || !M.anchors) return; try { localStorage.setItem('c7-bd-guide2', '1'); } catch (e) {}
  const g = $('#bdGuide'), svg = g.querySelector('svg'), labA = g.querySelector('[data-k=arrows]'), labK = g.querySelector('[data-k=key]');
  const NS = 'http://www.w3.org/2000/svg', mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; };
  svg.innerHTML = '';
  // three lines: two to the arrows, one to the key; each has a head at the control and a ring at its start
  const L = [0, 1, 2].map(() => ({ path: mk('path', { class: 'co-ln' }), head: mk('path', { class: 'co-hd', d: 'M0 0 L-11 -5.5 L-8 0 L-11 5.5 Z' }), dot: mk('circle', { class: 'co-dt', r: 3.2 }), ring: mk('circle', { class: 'co-rg', r: 9 }) }));
  g.hidden = false; const t0 = performance.now(); let raf = 0, alive = true;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function place(lab, x, y, ax, ay) { lab.style.transform = `translate(${Math.round(x - ax * lab.offsetWidth)}px,${Math.round(y - ay * lab.offsetHeight)}px)`; }
  function frame(now) {
    if (!alive) return;
    const A = M.anchors(), mr = machineEl.getBoundingClientRect(), cr = machineEl.querySelector('canvas').getBoundingClientRect(), ox = cr.left - mr.left, oy = cr.top - mr.top;
    const P = o => ({ x: o.x + ox, y: o.y + oy }), w = { x0: A.wing.x0 + ox, x1: A.wing.x1 + ox, y0: A.wing.y0 + oy, y1: A.wing.y1 + oy };
    const mU = P(A.monUp), dU = P(A.dayUp), key = P(A.key), W = mr.width, side = w.x0 > 250;
    svg.setAttribute('viewBox', `0 0 ${W} ${mr.height}`); svg.setAttribute('width', W); svg.setAttribute('height', mr.height);
    let sA, sK; // where each line starts, at its label
    if (side) {
      // wide screens: labels to the left of the wing, lines run in from the side
      const lx = w.x0 - 40;
      labA.dataset.side = labK.dataset.side = 'l';
      const ay = clamp(Math.min(mU.y, dU.y) - 30, 8 + labA.offsetHeight / 2, mr.height - 8);
      const ky = clamp(key.y + 34, 0, mr.height - 8 - labK.offsetHeight / 2);
      place(labA, lx, ay, 1, .5); place(labK, lx, ky, 1, .5);
      sA = { x: lx + 8, y: ay }; sK = { x: lx + 8, y: ky };
    } else {
      // phones: one label above the wing, one below it, lines drop in from them
      labA.dataset.side = 't'; labK.dataset.side = 'b';
      const ax = clamp((mU.x + dU.x) / 2, labA.offsetWidth / 2 + 8, W - labA.offsetWidth / 2 - 8), ay = w.y0 - 16;
      const kx = clamp(key.x, labK.offsetWidth / 2 + 8, W - labK.offsetWidth / 2 - 8), ky = w.y1 + 16;
      place(labA, ax, ay, .5, 1); place(labK, kx, ky, .5, 0);
      sA = { x: ax, y: ay + 6 }; sK = { x: kx, y: ky - 6 };
    }
    const seg = [[sA, mU, 0], [sA, dU, 120], [sK, key, 520]];
    const t = now - t0;
    seg.forEach(([a, b, delay], i) => {
      const l = L[i], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      // stop short of the control so the head sits just outside it
      const stop = Math.max(0, len - 16), ux = dx / len, uy = dy / len;
      const q = RM ? 1 : clamp((t - 250 - delay) / 650, 0, 1), e = 1 - Math.pow(1 - q, 3), cur = stop * e;
      const ex = a.x + ux * cur, ey = a.y + uy * cur;
      l.path.setAttribute('d', `M${a.x} ${a.y} L${ex} ${ey}`);
      l.head.setAttribute('transform', `translate(${ex} ${ey}) rotate(${Math.atan2(uy, ux) * 180 / Math.PI})`);
      l.head.style.opacity = q > 0 ? 1 : 0; l.dot.setAttribute('cx', a.x); l.dot.setAttribute('cy', a.y); l.dot.style.opacity = q > 0 ? 1 : 0;
      l.ring.setAttribute('cx', b.x); l.ring.setAttribute('cy', b.y); l.ring.style.opacity = q >= 1 ? 1 : 0;
    });
    labA.classList.toggle('in', RM || t > 250); labK.classList.toggle('in', RM || t > 770);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  const hide = () => {
    if (!alive) return; alive = false; g.classList.add('out'); machineEl.removeEventListener('pointerdown', hide);
    setTimeout(() => { cancelAnimationFrame(raf); g.hidden = true; g.classList.remove('out'); labA.classList.remove('in'); labK.classList.remove('in'); }, 450);
  };
  coStop = hide;
  setTimeout(() => machineEl.addEventListener('pointerdown', hide), 900); if (!/coHold/.test(location.search)) setTimeout(hide, 9000);
}
function bdOpenUI() { setTimeout(bdGuide, 1500); machineEl.classList.add('bd-on'); bdBtn.classList.add('on'); bdBtn.querySelector('b').textContent = 'أغلق النافذة'; bdBtn.querySelector('small').textContent = ''; bdHint.hidden = false; bdPickSync(true); }
function bdClose() {
  bdCard.classList.remove('in'); setTimeout(() => { bdCard.hidden = true; }, RM ? 0 : 500);
  machineEl.classList.remove('bd-on', 'bd-done'); bdBtn.classList.remove('on'); bdBtn.querySelector('b').textContent = 'ما الهدف الذي سجّله في يوم ميلادك؟'; bdBtn.querySelector('small').textContent = 'اضغط لتعرف'; bdHint.hidden = true;
  if (coStop) coStop();
  if (M) M.closeBirthday();
  machineEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
}
bdBtn.onclick = async () => {
  if (bdBtn.classList.contains('on')) { bdClose(); return; }
  await loadGoals();
  if (M) { machineEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); M.openBirthday(); bdOpenUI(); }
  else { bdOpenUI(); $('#bdFlat').hidden = false; }
};
// without 3D: two plain lists, the same result card
const bdD = $('#bdDay'), bdM = $('#bdMon');
bdD.innerHTML = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('');
bdM.innerHTML = MON_AR.map((m, i) => `<option value="${i + 1}">${m}</option>`).join('');
bdD.value = 5; bdM.value = 2;
$('#bdGo').onclick = async () => { await loadGoals(); bdLast = bdVariant(findBirthday(+bdD.value, +bdM.value)); bdRender(bdLast); };
const bdHooks = {
  onBirthday: (d, m) => { if (!GOALS) return null; bdLast = bdVariant(findBirthday(d, m)); return bdLast; },
  onBirthdayResult: r => { bdUnlock(); bdRender(r); },
  onBirthdayOpen: () => bdOpenUI(),
  onBirthdayType: (d, m, which) => bdTypeOpen(d, m, which),
  canPress: () => bdDone,
  onLocked: () => bdNudge()
};
// typing the date: tap a drum, or the link under the wing
function bdPickSync() {}
function bdTypeOpen() {}
// the counter's press opens once the visitor has found his goal on their birthday
let bdDone = false; try { bdDone = localStorage.getItem('c7-bd') === '1'; } catch (e) {}
const mpLock = $('#mpLock');
function bdUnlock() { bdDone = true; try { localStorage.setItem('c7-bd', '1'); } catch (e) {} machineEl.classList.remove('locked'); mpLock.hidden = true; }
if (!bdDone) { machineEl.classList.add('locked'); mpLock.hidden = false; }
// arriving from the store's banner (#bd): bring the birthday button into view and give it a nudge
if (location.hash === '#bd') setTimeout(() => { bdBtn.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => { bdBtn.classList.add('nudge'); }, 900); }, 1200);
function bdNudge() { bdBtn.classList.remove('nudge'); void bdBtn.offsetWidth; bdBtn.classList.add('nudge'); bdBtn.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); }
// the birthday reveal as a video: wing open, the drums turning to the year, the plaque, then the card with the pieces
let bdVidFile = null, bdVidFor = '';
async function bdVideo() {
  const btn = $('#bdVideo'); if (!btn || !bdLast || !M) return;
  const lab = btn.lastChild, key = bdLast.day + '-' + bdLast.month;
  if (bdVidFile && bdVidFor === key) {
    const r = bdLast, text = `هدف كريستيانو في يوم ميلادي (${r.day} ${MON_AR[r.month - 1]}). اكتشف هدفه في يوم ميلادك، وسارع بطلب تيشيرت الألف هدف من متجر ميروس https://cristiano.merosx.com/`;
    try { if (navigator.canShare && navigator.canShare({ files: [bdVidFile] })) { await navigator.share({ files: [bdVidFile], title: 'CRISTIANO 7 · MEROS', text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    saveFile(bdVidFile); lab.textContent = 'حُفظ الفيديو'; setTimeout(() => { lab.textContent = 'شارك الفيديو'; }, 2400); return;
  }
  btn.disabled = true; btn.classList.add('rec'); lab.textContent = 'يُصوَّر الفيديو…';
  machineEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  const r = bdLast;
  try {
    bdVidFile = await machineVideo(q => btn.style.setProperty('--q', q), { card: () => bdImage(r), replay: () => M.replayBirthday(r), wide: true, title: 'O TEU DIA · ' + String(r.day).padStart(2, '0') + '/' + String(r.month).padStart(2, '0'), big: `${String(r.d).padStart(2, '0')} · ${String(r.m).padStart(2, '0')} · ${r.year}`, sub: `هدف كريستيانو في يوم ميلادي · ${r.day} ${MON_AR[r.month - 1]}` });
    bdVidFile = new File([bdVidFile], `meros-cristiano7-birthday-${r.day}-${r.month}.${bdVidFile.name.split('.').pop()}`, { type: bdVidFile.type });
    bdVidFor = key; lab.textContent = 'شارك الفيديو'; btn.classList.add('ready');
    if (!(navigator.canShare && navigator.canShare({ files: [bdVidFile] }))) { saveFile(bdVidFile); lab.textContent = 'حُفظ الفيديو'; }
  } catch (e) { lab.textContent = 'فيديو يوم ميلادك'; if (/debug/.test(location.search)) console.error('bd video', e); M && M.record(null); }
  btn.disabled = false; btn.classList.remove('rec');
  setTimeout(() => bdCard.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' }), 300);
}

function bdSeal(g, x, y, r) {
  // a black plate like the engraved plates on trophies: brushed black metal, four gold screws, the goal number cut in gold, a thin gold rule at the foot
  const p4 = n => String(n).padStart(4, '0'), ords = r.pick.ords;
  const num = ords.length === 1 ? p4(ords[0]) : ords.length === 2 ? p4(ords[0]) + ' · ' + p4(ords[1]) : p4(ords[0]) + ' – ' + p4(ords[ords.length - 1]);
  const PW = 300, PH = 64, x0 = x - PW / 2, y0 = y - PH / 2;
  g.save(); g.direction = 'ltr';
  g.shadowColor = 'rgba(30,18,4,.55)'; g.shadowBlur = 10; g.shadowOffsetY = 4;
  rrect(g, x0, y0, PW, PH, 7); const base = g.createLinearGradient(0, y0, 0, y0 + PH); base.addColorStop(0, '#26262a'); base.addColorStop(.5, '#141416'); base.addColorStop(1, '#0b0b0c'); g.fillStyle = base; g.fill(); g.restore();
  g.save(); rrect(g, x0, y0, PW, PH, 7); g.clip();
  // brushed grain: faint horizontal strokes
  for (let i = 0; i < 70; i++) { const yy = y0 + 1 + i * (PH - 2) / 70; g.fillStyle = `rgba(255,255,255,${(.018 + ((i * 37) % 11) / 400).toFixed(3)})`; g.fillRect(x0, yy, PW, .6); }
  const sh = g.createLinearGradient(x0, y0, x0 + PW, y0 + PH); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.42, 'rgba(255,255,255,.07)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(x0, y0, PW, PH);
  g.restore();
  g.save(); g.direction = 'ltr';
  rrect(g, x0 + .5, y0 + .5, PW - 1, PH - 1, 7); g.strokeStyle = 'rgba(226,196,143,.55)'; g.lineWidth = 1; g.stroke();
  g.beginPath(); g.moveTo(x0 + 8, y0 + 1.5); g.lineTo(x0 + PW - 8, y0 + 1.5); g.strokeStyle = 'rgba(255,255,255,.16)'; g.stroke();
  // gold screws
  [[x0 + 11, y0 + 11], [x0 + PW - 11, y0 + 11], [x0 + 11, y0 + PH - 11], [x0 + PW - 11, y0 + PH - 11]].forEach(([sx, sy], k) => {
    const sg = g.createRadialGradient(sx - 1.4, sy - 1.6, .4, sx, sy, 4.4); sg.addColorStop(0, '#fbe7b8'); sg.addColorStop(.6, '#b88d4b'); sg.addColorStop(1, '#6b4f24');
    g.beginPath(); g.arc(sx, sy, 4.2, 0, Math.PI * 2); g.fillStyle = sg; g.fill();
    const a = .6 + k * .7; g.beginPath(); g.moveTo(sx - Math.cos(a) * 2.6, sy - Math.sin(a) * 2.6); g.lineTo(sx + Math.cos(a) * 2.6, sy + Math.sin(a) * 2.6); g.strokeStyle = 'rgba(50,32,8,.8)'; g.lineWidth = .9; g.stroke();
  });
  const gold = (yTop, yBot) => { const gg = g.createLinearGradient(0, yTop, 0, yBot); gg.addColorStop(0, '#fbe7b8'); gg.addColorStop(.5, '#e2c48f'); gg.addColorStop(1, '#a9803f'); return gg; };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const cut = (t, ty, font, sp, maxW) => { g.font = font; if ('letterSpacing' in g) g.letterSpacing = sp + 'px'; let f = font; while (g.measureText(t).width > maxW) { const m = f.match(/(\d+(?:\.\d+)?)px/); const n = +m[1] - .5; if (n < 6) break; f = f.replace(m[0], n + 'px'); g.font = f; } g.fillStyle = 'rgba(0,0,0,.85)'; g.fillText(t, x, ty - .8); g.fillStyle = gold(ty - 10, ty + 10); g.fillText(t, x, ty); };
  cut((ords.length > 1 ? 'GOLOS Nº' : 'GOLO Nº') + '  ·  ROAD TO 1000', y - 15, '600 9px LamaX', 2.4, PW - 60);
  cut(num, y + 5, '600 21px LamaX', 2, PW - 60);
  // the thin gold rule at the foot
  const rl = g.createLinearGradient(x0 + 40, 0, x0 + PW - 40, 0); rl.addColorStop(0, 'rgba(226,196,143,0)'); rl.addColorStop(.5, 'rgba(226,196,143,.95)'); rl.addColorStop(1, 'rgba(226,196,143,0)');
  g.fillStyle = rl; g.fillRect(x0 + 40, y0 + PH - 12, PW - 80, 1.4);
  if ('letterSpacing' in g) g.letterSpacing = '0px'; g.textBaseline = 'alphabetic'; g.restore();
}
async function bdImage(r) {
  await document.fonts.ready;
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const V = BD_V[r.v || 't'], SL = bdSlots(r);
  const [logo, a, b, d, mark] = await Promise.all(['img/meros.png', ...SL, 'img/cr7-mark.svg'].map(loadImg));
  g.fillStyle = '#08090a'; g.fillRect(0, 0, W, H);
  const ph = 400, gw = (W - 80 - 24) / 3;
  [a, b, d].forEach((im, i) => { g.save(); rrect(g, 40 + i * (gw + 12), 40, gw, ph, 22); g.clip(); drawSlot(g, im, SL[i], 40 + i * (gw + 12), 40, gw, ph); g.restore(); });
  const fade = g.createLinearGradient(0, 260, 0, 470); fade.addColorStop(0, 'rgba(8,9,10,0)'); fade.addColorStop(1, '#08090a'); g.fillStyle = fade; g.fillRect(0, 260, W, 210);
  // brass card
  const px = 70, py = 360, pw = W - 140, phh = 600;
  const brass = g.createLinearGradient(px, py, px + pw, py + phh); brass.addColorStop(0, '#e9cf98'); brass.addColorStop(.35, '#c9a46a'); brass.addColorStop(.7, '#9c7a43'); brass.addColorStop(1, '#d9b980');
  g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 30; rrect(g, px, py, pw, phh, 26); g.fillStyle = brass; g.fill(); g.restore();
  g.strokeStyle = 'rgba(60,40,15,.55)'; g.lineWidth = 3; rrect(g, px + 18, py + 18, pw - 36, phh - 36, 16); g.stroke();
  const ink = '#2b1d0b'; g.fillStyle = ink; g.textAlign = 'center';
  g.direction = 'rtl'; g.font = '600 40px Lama'; g.fillText(`هدف كريستيانو في يوم ميلادي · ${r.day} ${MON_AR[r.month - 1]}`, W / 2, py + 92, pw - 80);
  g.direction = 'ltr';
  { const t = `${pad2(r.d)} · ${pad2(r.m)} · ${r.year}`; let fs = 92; g.font = `800 ${fs}px LamaX`; while (g.measureText(t).width > pw - 160 && fs > 50) { fs -= 2; g.font = `800 ${fs}px LamaX`; }
    // engraved: a light lip under the cut, a dark rim above it, then the recessed figures
    g.fillStyle = 'rgba(255,240,205,.55)'; g.fillText(t, W / 2, py + 214 + 2);
    g.fillStyle = 'rgba(30,18,4,.55)'; g.fillText(t, W / 2, py + 214 - 1.5);
    const eg = g.createLinearGradient(0, py + 214 - fs * .8, 0, py + 214); eg.addColorStop(0, '#3a280e'); eg.addColorStop(1, '#5c4219'); g.fillStyle = eg; g.fillText(t, W / 2, py + 214);
    g.fillStyle = ink; }
  g.font = '700 44px LamaX'; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillText(`${TEAM[r.pick.team][1]}  ${r.pick.score.replace('-', '–')}  ${r.pick.opp.toUpperCase()}`, W / 2, py + 312, pw - 90);
  g.font = '600 28px LamaX'; if ('letterSpacing' in g) g.letterSpacing = '4px'; g.fillText(`${r.pick.comp.toUpperCase()}  ·  ${r.n > 1 ? "GOLOS" : "GOLO"} Nº ${r.ord}`, W / 2, py + 370, pw - 90);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.strokeStyle = 'rgba(43,29,11,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 90, py + 410); g.lineTo(px + pw - 90, py + 410); g.stroke();
  g.direction = 'rtl'; g.font = '500 33px Lama';
  const words = r.note.split(' '), lines = []; let line = '';
  words.forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > pw - 120) { lines.push(line); line = w; } else line = t; }); lines.push(line);
  const nl = r.dist === 0 ? 1 : 3; lines.slice(0, nl).forEach((l, i) => g.fillText(l, W / 2, py + 462 + i * 46));
  // the seal: the number of this goal on the road to 1000, only on a day he scored
  if (r.dist === 0) bdSeal(g, W / 2, py + 522, r);
  // the invitation
  g.fillStyle = '#f3eee5'; g.direction = 'rtl'; g.font = '600 50px Lama'; g.fillText(V.line, W / 2, 1068);
  g.fillStyle = '#e2c48f'; g.font = '500 34px Lama'; g.fillText('كولكشن كريستيانو حصرياً من ميروس · merosx.com', W / 2, 1122);
  g.fillStyle = '#a7a199'; g.font = '500 28px Lama'; g.fillText('اكتشف هدفه في يوم ميلادك على cristiano.merosx.com', W / 2, 1176);
  g.direction = 'ltr';
  const lh = 44, lw = lh * logo.naturalWidth / logo.naturalHeight; g.drawImage(logo, 70, 1270 - lh / 2, lw, lh);
  g.fillStyle = '#a7a199'; g.textAlign = 'right'; g.font = '600 26px LamaX'; g.fillText('merosx.com', W - 70, 1280);
  const mh = 74, mw = mh * 1140 / 1320; g.globalAlpha = .9; g.drawImage(mark, W / 2 - mw / 2, 1232, mw, mh); g.globalAlpha = 1;
  return new Promise(res => c.toBlob(res, 'image/jpeg', .92));
}
async function bdOgImage(r) {
  const card = await loadImg(URL.createObjectURL(await bdImage(r)));
  const SL = bdSlots(r), ims = await Promise.all(SL.map(loadImg));
  const W = 1200, H = 630, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#08090a'; g.fillRect(0, 0, W, H);
  const cw = Math.round(H * 1080 / 1350), cx = (W - cw) / 2, side = (W - cw) / 2 - 18;
  [[0, 12], [2, W - 12 - side]].forEach(([k, x]) => { const im = ims[k]; g.save(); rrect(g, x, 12, side, H - 24, 18); g.clip(); drawSlot(g, im, SL[k], x, 12, side, H - 24); g.fillStyle = 'rgba(8,9,10,.25)'; g.fillRect(x, 12, side, H - 24); g.restore(); });
  g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30; g.drawImage(card, cx, 0, cw, H); g.restore();
  return new Promise(res => c.toBlob(res, 'image/webp', .78));
}
window.__bdOg = async (mmdd, v) => { await loadGoals(); const r = findBirthday(+mmdd.slice(2), +mmdd.slice(0, 2)); r.v = v; const b = await bdOgImage(r); return new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }); };
window.__bdCard = async (mmdd, v) => { await loadGoals(); const r = findBirthday(+mmdd.slice(2), +mmdd.slice(0, 2)); r.v = v; const b = await bdImage(r); return new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); }); };
window.__bdImage = r => bdImage(r || bdLast);
if (/debug/.test(location.search)) window.__bdTest = async (d, m) => { await loadGoals(); M.pickBirthday(d, m); setTimeout(() => M.reveal(), 1200); };
// the share sheet
const sh = $('#bdSheet');
let shR = null, shImg = null, shVid = null, shMode = 'img';
function bdShareText(r) { return bdXText(r).replace('@MerosFrame', 'ميروس') + '\n' + bdLink(r); }
async function shOpen(r) {
  shR = r; shImg = null; shVid = null; shSet('img');
  $('#shText').value = bdShareText(r);
  if (typeof sh.showModal === 'function') sh.showModal(); else sh.setAttribute('open', '');
  $('#shPrev').innerHTML = '<span class="sh-wait">تُجهَّز البطاقة…</span>';
  const blob = await bdImage(r); shImg = new File([blob], `meros-cristiano7-birthday-${r.day}-${r.month}.jpg`, { type: 'image/jpeg' });
  if (shMode === 'img') shShow();
}
function shSet(m) { shMode = m; sh.querySelectorAll('.sh-tab').forEach(t => t.classList.toggle('on', t.dataset.m === m)); $('#shRec').hidden = !(m === 'vid' && !shVid); shShow(); }
function shShow() {
  const p = $('#shPrev'), f = shMode === 'img' ? shImg : shVid;
  $('#shSave').disabled = $('#shGo').disabled = !f;
  if (!f) { p.innerHTML = shMode === 'img' ? '<span class="sh-wait">تُجهَّز البطاقة…</span>' : '<span class="sh-wait">صوّر الفيديو من الآلة نفسها، وتبقى هذه النافذة معك.</span>'; return; }
  const u = URL.createObjectURL(f); p.innerHTML = shMode === 'img' ? `<img src="${u}" alt="بطاقة يوم ميلادك">` : `<video src="${u}" controls playsinline loop></video>`;
}
sh.querySelectorAll('.sh-tab').forEach(t => t.onclick = () => shSet(t.dataset.m));
$('#shClose').onclick = () => sh.close ? sh.close() : sh.removeAttribute('open');
$('#shCopy').onclick = async () => { const b = $('#shCopy'); try { await navigator.clipboard.writeText($('#shText').value); } catch (e) { $('#shText').select(); document.execCommand('copy'); } b.textContent = 'نُسخ النص'; setTimeout(() => { b.textContent = 'انسخ النص'; }, 1800); };
$('#shSave').onclick = () => { const f = shMode === 'img' ? shImg : shVid; if (f) saveFile(f); };
$('#shGo').onclick = async () => {
  const f = shMode === 'img' ? shImg : shVid; if (!f) return; const text = $('#shText').value;
  try { await navigator.clipboard.writeText(text); } catch (e) {}
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  saveFile(f);
};
$('#shRec').onclick = async () => {
  if (!M || !shR) return; const b = $('#shRec'), r = shR; b.disabled = true; b.textContent = 'يُصوَّر الفيديو…';
  if (sh.close) sh.close(); machineEl.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  try {
    const v = await machineVideo(q => b.style.setProperty('--q', q), { card: () => bdImage(r), replay: () => M.replayBirthday(r), wide: true, title: 'O TEU DIA · ' + pad2(r.day) + '/' + pad2(r.month), big: `${pad2(r.d)} · ${pad2(r.m)} · ${r.year}`, sub: `هدف كريستيانو في يوم ميلادي · ${r.day} ${MON_AR[r.month - 1]}` });
    shVid = new File([v], `meros-cristiano7-birthday-${r.day}-${r.month}.${v.name.split('.').pop()}`, { type: v.type });
  } catch (e) { if (/debug/.test(location.search)) console.error('bd video', e); M && M.record(null); }
  b.disabled = false; b.textContent = 'صوّر الفيديو';
  if (sh.showModal) sh.showModal(); else sh.setAttribute('open', ''); shSet('vid');
};
if (!(pickMime() && HTMLCanvasElement.prototype.captureStream)) sh.querySelector('.sh-tab[data-m="vid"]').hidden = true;
async function bdShare() {
  if (!bdLast) return;
  const btn = $('#bdShare'), lab = btn.lastChild, label = lab.textContent; btn.disabled = true; lab.textContent = 'تُجهَّز البطاقة…';
  const r = bdLast, text = `هدف كريستيانو في يوم ميلادي (${r.day} ${MON_AR[r.month - 1]}): ${TEAM[r.pick.team][0]} ${r.pick.score} ضد ${r.pick.opp}، ${r.year}. اكتشف هدفه في يوم ميلادك، وسارع بطلب تيشيرت الألف هدف من متجر ميروس`;
  try {
    const blob = await bdImage(r), file = new File([blob], `meros-cristiano7-birthday-${r.day}-${r.month}.jpg`, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'CRISTIANO 7 · MEROS', text: text + ' https://cristiano.merosx.com/' });
    else { saveFile(file); lab.textContent = 'حُفظت البطاقة'; setTimeout(() => { lab.textContent = label; }, 2400); btn.disabled = false; return; }
  } catch (e) {}
  btn.disabled = false; lab.textContent = label;
}

$('#mPress').onclick = () => { if (!bdDone && M) { bdNudge(); return; } const b = $('#mPress'); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 160); if (M) { M.plaqueOut ? showPlaque() : M.press(); } else showPlaque(); };
const loadMachine = async () => {
  try {
    const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('no webgl');
    await document.fonts.ready;
    const [mod, svg, logoSVG] = await Promise.all([import('./js/machine.js'), fetch('img/cr7-mark.svg').then(r => r.text()), fetch('img/meros-logo.svg').then(r => r.text())]);
    M = mod.mountMachine(machineEl, { count: 992, markSVG: svg, logoSVG, onPlaque: showPlaque, onAgain: showPlaque, onLost: () => { machineEl.classList.remove('live'); machineEl.classList.add('flat'); }, ...bdHooks });
    machineEl.classList.add('live');
    if (bdForce) setTimeout(async () => { await loadGoals(); M.openBirthday(); setTimeout(() => { M.pickBirthday(+bdForce.slice(2), +bdForce.slice(0, 2)); setTimeout(() => M.reveal(), 900); }, 1600); }, 700);
  } catch (e) { machineEl.classList.add('flat'); if (bdForce) setTimeout(async () => { await loadGoals(); bdD.value = +bdForce.slice(2); bdM.value = +bdForce.slice(0, 2); $('#bdGo').click(); }, 300); if (/debug/.test(location.search)) { const d = document.createElement('p'); d.className = 'm-err'; d.textContent = 'machine: ' + (e && (e.stack || e.message) || e); machineEl.appendChild(d); } }
};
/* ---------- the archive sphere ---------- */
const orbStage = $('#orbStage');
const ORB = [...new Set([...CAMP.map(c => c[0]), ...P.flatMap(p => p.imgs.filter(i => !/^https?:/.test(i[0])).map(i => i[0])), ...P.map(p => p.imgs[0][2]).filter(Boolean)])];
$('#orbFlat').innerHTML = ORB.slice(0, 8).map(src => `<img loading="lazy" src="${src}" alt="">`).join('');
const orbList = ORB.map(src => { const p = P.find(q => q.imgs.some(i => i[0] === src || i[2] === src)); return { src, t: p ? p.name : 'CRISTIANO 7', k: p && p.k }; });
const loadOrb = async () => {
  try {
    const c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) throw new Error('no webgl');
    const [mod, mark, meros] = await Promise.all([import('./js/machine.js'), fetch('img/cr7-mark.svg').then(r => r.text()), fetch('img/meros-symbol.svg').then(r => r.text())]);
    mod.mountSphere(orbStage, { images: ORB, markSVG: mark, merosSVG: meros, onPick: i => openViewer(orbList, i), onLost: () => { orbStage.classList.remove('live'); orbStage.classList.add('flat'); } });
    orbStage.classList.add('live');
  } catch (e) { orbStage.classList.add('flat'); if (/debug/.test(location.search)) console.error('orb', e); }
};
const oIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { oIO.disconnect(); loadOrb(); } }, { rootMargin: '500px 0px' });
oIO.observe(orbStage);

if (bdForce) setTimeout(() => machineEl.scrollIntoView({ behavior: 'auto', block: 'center' }), 400);
const mIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { mIO.disconnect(); loadMachine(); } }, { rootMargin: '600px 0px' });
mIO.observe(machineEl);

/* ---------- slideshows: every photo of a piece, a new one every 1.5 s while it is on screen ---------- */
const STEP = 1500;
document.addEventListener('error', e => { const im = e.target; if (im && im.tagName === 'IMG' && im.dataset.lo && !im.src.endsWith(im.dataset.lo)) im.src = im.dataset.lo; }, true);
const slideIO = new IntersectionObserver(es => es.forEach(e => { const s = e.target._sl; if (s) e.isIntersecting ? s.start() : s.stop(); }), { threshold: .2 });
let slSeq = 0;
const imgTag = ([src, alt, lo], cls = '', lazy = true) => `<img ${lazy ? 'loading="lazy" ' : ''}decoding="async" src="${src}" alt="${esc(alt || '')}"${lo ? ` data-lo="${lo}"` : ''}${cls ? ` class="${cls}"` : ''}>`;
function slideshow(box, list, { bar = true, onStep } = {}) {
  box.classList.add('sl');
  const imgs = [box.querySelector('img')]; imgs[0].classList.add('on');
  if (list.length < 2) return;
  const bad = new Set(); let i = 0, timer = 0, busy = false, segs = null;
  if (bar) { const b = document.createElement('span'); b.className = 'sl-bar'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = list.map(() => '<i></i>').join(''); box.appendChild(b); segs = [...b.children]; }
  const mark = () => { segs && segs.forEach((s, j) => { s.classList.toggle('done', j < i); s.classList.remove('on'); }); if (segs) { void segs[i].offsetWidth; segs[i].classList.add('on'); } onStep && onStep(i); };
  const get = j => imgs[j] ? Promise.resolve(imgs[j]) : new Promise(res => {
    const im = new Image(); im.decoding = 'async'; im.alt = ''; im.src = list[j][0];
    const ok = () => { imgs[j] = im; box.insertBefore(im, segs ? segs[0].parentNode : null); res(im); };
    const no = () => { bad.add(j); res(null); };
    if (im.decode) im.decode().then(ok, no); else { im.onload = ok; im.onerror = no; }
  });
  const next = async () => {
    if (busy || bad.size >= list.length - 1) return; busy = true;
    let j = i, im = null;
    for (let n = 0; n < list.length && !im; n++) { j = (j + 1) % list.length; if (!bad.has(j)) im = await get(j); }
    if (im && j !== i) { imgs[i].classList.remove('on'); im.classList.add('on'); i = j; mark(); get((i + 1) % list.length); }
    busy = false;
  };
  const s = {
    start() { if (timer || RM) return; mark(); get(1); timer = setTimeout(function run() { next(); timer = setTimeout(run, STEP); }, STEP + (s.phase || 0)); },
    stop() { clearTimeout(timer); timer = 0; segs && segs.forEach(x => x.classList.remove('on')); },
    phase: (slSeq++ % 5) * 220
  };
  box._sl = s; slideIO.observe(box);
}

/* ---------- new arrivals: large cards, every photo in a slow slideshow ---------- */
const NWLINE = { nazra: 'نظرة تخرج من الظل، والرقم الذي ينتظره العالم.', profile7: 'خط واحد يرسم البروفايل، والرقم 7 بالذهب.', cv_ink: 'حبر هادئ على عاجي، بحجم يملأ الجدار حتى 85×120 سم.', cv_gallery: 'روح المعرض الفني على جدارك، مع 1000 بالذهب.', cv_mono: 'مونوكروم بجودة المتاحف، و1000 · VII بالذهب الخافت.', ps_ink: 'الوقفة الأيقونية بالحبر، في إطار جاهز للتعليق.', ps_gallery: 'بوستر المعرض بخامة عاجية دافئة وإطار أنيق.', ps_mono: 'البروفايل المونوكروم، بثلاثة مقاسات وأربعة إطارات.' };
$('#nwGrid').innerHTML = NEWP.map((p, i) => `<article class="nw-card rv${p.cat === 'hoodie' ? ' big' : ''}" data-k="${p.k}">
  <div class="nw-media">${imgTag([p.imgs[0][0], p.name + ' · ' + p.imgs[0][1]])}<span class="nw-badge">جديد</span><span class="nw-no" dir="ltr">N° ${String(i + 1).padStart(2, '0')}</span></div>
  <div class="nw-info"><span class="nw-cat">${CAT[p.cat]}</span><h3>${esc(p.name.replace(/^[^—]+—\s*/, ''))}</h3><div class="en">${esc(p.en)}</div><p>${NWLINE[p.k] || ''}</p>
  <div class="nw-row"><span class="pr">${price(p)}</span><span class="nw-acts"><button type="button" class="btn ghost sm" data-open="${p.k}">التفاصيل</button><a class="btn sm" href="${SHOP}${p.url}">اطلبها</a></span></div></div></article>`).join('');
$$('#nwGrid .nw-card').forEach(c => slideshow($('.nw-media', c), byK[c.dataset.k].imgs));
$('#nwGrid').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) return openSheet(b.dataset.open); const m = e.target.closest('.nw-media'); if (m) openSheet(m.closest('.nw-card').dataset.k); });

/* ---------- 1000 legacy pieces ---------- */
const LEGK = ['mil', 'monolith', 'tallies', 'edicao'];
const LEGTAG = { mil: '1000 · MIL GOLOS', monolith: '7 · MONOLITH', tallies: '0999 → 1000', edicao: 'EDIÇÃO Nº 1000' };
const LEGLINE = {
  mil: 'الرقم الذي ينتظره العالم، مطبوع كبيراً على ظهر هودي أسود ثقيل.',
  monolith: 'الرقم 7 كنصب تذكاري، والإرث كله في قطعة واحدة.',
  tallies: 'ألف خط يدوي، يُعدّ كما تُعدّ الأيام حتى الهدف الأخير.',
  edicao: 'العدد التاريخي على الجدار، كانفس بدون إطار بعدة مقاسات.' };
$('#lgTrack').innerHTML = LEGK.map((k, i) => { const p = byK[k]; return `<article class="lg-card" data-k="${k}">
  <div class="lg-media">${imgTag([p.imgs[0][0], p.name + ' · ' + p.imgs[0][1], p.imgs[0][2]], '', i > 0)}
  <span class="lg-no" dir="ltr">0${i + 1} / 04</span></div>
  <div class="lg-info"><span class="lg-tag" dir="ltr">${LEGTAG[k]}</span><h3>${esc(p.name)}</h3><p>${LEGLINE[k]}</p>
  <div class="lg-row"><span class="pr">${price(p)}</span><span class="lg-acts"><button type="button" class="btn ghost sm" data-open="${k}">التفاصيل</button><a class="btn sm" href="${SHOP}${p.url}">اطلبها</a></span></div></div></article>`; }).join('');
$('#lgTrack').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openSheet(b.dataset.open); else { const m = e.target.closest('.lg-media'); if (m) openSheet(m.closest('.lg-card').dataset.k); } });
$$('.lg-card').forEach(c => slideshow($('.lg-media', c), byK[c.dataset.k].imgs));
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
const SCENEK = [['monolith', 'goat', 'mil', 'cap'], null, null, ['tallies', 'cap', 'pad', 'edicao'], null, null];
const sceneList = CAMP.map(([src, t, s, k], n) => { const ks = k ? [k] : SCENEK[n] || []; const seen = new Set([src]); const out = [[src, t + ' · ' + s]]; ks.forEach(kk => byK[kk].imgs.forEach(im => { if (!seen.has(im[0])) { seen.add(im[0]); out.push([im[0], byK[kk].name + ' · ' + im[1], im[2]]); } })); return out; });
$('#mosaic').innerHTML = CAMP.map(([src, t, s], n) => `<button type="button" class="rv" data-n="${n}"><div class="mz">${imgTag([src, t + ' · ' + s])}</div><figcaption><b><i>${String(n + 1).padStart(2, '0')}</i>${esc(t)}</b><small>${esc(s)}</small></figcaption></button>`).join('');
const campList = CAMP.map(([src, t, s, k]) => ({ src, t: t + ' · ' + s, k }));
$$('#mosaic .mz').forEach((m, n) => slideshow(m, sceneList[n], { onStep: i => { m._i = i; } }));
$('#mosaic').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = +b.dataset.n, k = CAMP[n][3]; openViewer(sceneList[n].map(([src, t]) => ({ src, t, k })), b.querySelector('.mz')._i || 0); });

/* pieces grid + filter */
const grid = $('#grid');
const LEG = ['monolith', 'mil', 'tallies', 'edicao'];
const REST = P.filter(p => !LEG.includes(p.k)).sort((a, b) => (b.nw || 0) - (a.nw || 0));
grid.innerHTML = REST.map(p => `<button type="button" class="card rv${p.nw ? ' is-new' : ''}" data-k="${p.k}" data-cat="${p.cat === 'canvas' || p.cat === 'poster' ? 'art' : p.cat}" aria-label="${esc(p.name)}">
  <div class="ph"><span class="no">${no[p.k]} / ${P.length}</span>${p.nw ? '<span class="nw-badge">جديد</span>' : ''}
  ${imgTag([p.imgs[0][0], p.name + ' · ' + p.imgs[0][1], p.imgs[0][2]])}</div>
  <h3>${esc(p.name)}</h3><div class="en">${esc(p.en)}</div>
  <div class="row"><span class="pr">${price(p)}</span><span class="go"><i class="dot" style="background:${COLOR[p.color] || '#888'}"></i>التفاصيل</span></div></button>`).join('');
const CATS = [['all', 'الكل'], ['new', 'الجديد'], ['hoodie', 'الهودي'], ['art', 'اللوحات والبوسترات'], ['tee', 'التيشيرتات'], ['acc', 'الإكسسوارات']];
$('#chips').innerHTML = CATS.map(([c, t], i) => `<button type="button" class="chip" role="tab" data-c="${c}" aria-selected="${i === 0}">${t}<small>${c === 'all' ? REST.length : c === 'new' ? REST.filter(p => p.nw).length : c === 'art' ? REST.filter(p => p.cat === 'canvas' || p.cat === 'poster').length : REST.filter(p => p.cat === c).length}</small></button>`).join('');
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('.chip'); if (!b) return;
  $$('.chip').forEach(x => x.setAttribute('aria-selected', x === b));
  $$('.card', grid).forEach(c => { c.hidden = !(b.dataset.c === 'all' || c.dataset.cat === b.dataset.c || (b.dataset.c === 'new' && c.classList.contains('is-new'))); if (!c.hidden) c.classList.add('in'); });
});
$$('.card', grid).forEach(c => slideshow($('.ph', c), byK[c.dataset.k].imgs));
grid.addEventListener('click', e => { const c = e.target.closest('.card'); if (c) openSheet(c.dataset.k); });

/* product sheet */
const sheet = $('#sheet'), sheetIn = $('#sheetIn');
function openSheet(k) {
  const p = byK[k]; if (!p) return;
  const m = p.imgs;
  sheetIn.innerHTML = `<div class="gal"><div class="track">${m.map(([src, alt, lo], j) => `<img ${j > 1 ? 'loading="lazy" ' : ''}src="${src}" alt="${esc(p.name + ' · ' + alt)}"${lo ? ` data-lo="${lo}"` : ''}>`).join('')}</div>
    ${m.length > 1 ? `<div class="dots">${m.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><button type="button" class="gb p" aria-label="السابق">›</button><button type="button" class="gb n" aria-label="التالي">‹</button>` : ''}</div>
    <div class="info"><span class="k">CRISTIANO 7 · ${no[k]} / ${P.length} · ${CAT[p.cat]}</span><h3>${esc(p.name)}</h3><div class="en">${esc(p.en)}</div>
    <div class="pr">${price(p)}</div><p>${esc(p.d)}</p>
    <div class="facts"><div><small>${p.cat === 'canvas' || p.cat === 'poster' ? 'الإطار' : 'اللون'}</small><b><i class="dot" style="background:${COLOR[p.color] || '#888'}"></i>${esc(p.color)}</b></div><div><small>${p.cat === 'canvas' || p.cat === 'poster' ? 'المقاسات (سم)' : 'المقاس'}</small><b dir="ltr">${esc(p.size)}</b></div></div>
    <div class="acts"><a class="btn" href="${SHOP}${p.url}">اطلبها من متجر ميروس</a><button type="button" class="btn ghost" id="shareBtn">مشاركة</button></div>
    <span class="note">الدفع والشحن من متجر ميروس على سلة، مع توصيل لكل مدن السعودية.</span></div>`;
  const track = $('.track', sheetIn), dots = $$('.dots i', sheetIn);
  const sync = () => { const n = Math.round(Math.abs(track.scrollLeft) / track.clientWidth); dots.forEach((d, i) => d.classList.toggle('on', i === n)); };
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  const go = d => track.scrollBy({ left: -d * track.clientWidth, behavior: RM ? 'auto' : 'smooth' });
  const bn = $('.gb.n', sheetIn), bp = $('.gb.p', sheetIn); if (bn) { bn.onclick = () => go(1); bp.onclick = () => go(-1); }
  clearInterval(sheet._auto);
  if (m.length > 1 && !RM) {
    const at = () => Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
    sheet._auto = setInterval(() => { const n = at(); n >= m.length - 1 ? track.scrollTo({ left: 0, behavior: 'smooth' }) : go(1); }, STEP);
    ['pointerdown', 'wheel', 'touchstart'].forEach(ev => track.addEventListener(ev, () => clearInterval(sheet._auto), { once: true, passive: true }));
    [bn, bp].forEach(b => b && b.addEventListener('click', () => clearInterval(sheet._auto)));
  }
  $('#shareBtn').onclick = async () => {
    const url = `${location.origin}/#piece-${k}`;
    try { if (navigator.share) await navigator.share({ title: p.name + ' — CRISTIANO 7', url }); else { await navigator.clipboard.writeText(url); $('#shareBtn').textContent = 'نُسخ الرابط'; } } catch (e) {}
  };
  if (!sheet.open) sheet.showModal();
  history.replaceState(null, '', '#piece-' + k);
}
sheet.addEventListener('close', () => { clearInterval(sheet._auto); sheetIn.innerHTML = ''; if (location.hash.startsWith('#piece-')) history.replaceState(null, '', location.pathname); });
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
$('#stops').innerHTML = STOPS.map(([n, h, t, ks]) => `<li class="stop rv"><span class="n">Nº ${n}</span><div><h3>${h}</h3><p>${t}</p></div><div class="th">${ks.map(k => `<button type="button" data-k="${k}" aria-label="${esc(byK[k].name)}">${imgTag([byK[k].imgs[0][0], '', byK[k].imgs[0][2]])}</button>`).join('')}</div></li>`).join('');
$('#stops').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) openSheet(b.dataset.k); });

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -40px' });
$$('.rv').forEach((el, n) => { el.style.transitionDelay = (n % 4) * 80 + 'ms'; io.observe(el); });
})();
