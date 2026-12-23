// Builds the Vercel site for cristiano.merosx.com into site/dist.
// The page lives in site/src; the media (img, video, fonts) is shared with the collection page at the repo root.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '..'), DIST = path.join(HERE, 'dist');
await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(DIST, { recursive: true });
for (const d of ['img', 'video', 'fonts']) await fs.cp(path.join(ROOT, d), path.join(DIST, d), { recursive: true });
await fs.cp(path.join(HERE, 'src'), DIST, { recursive: true });

// Version the page's own code files by content, so a browser or a proxy in front of the domain
// can never pair a new page with an old stylesheet or script.
const ver = async f => createHash('sha1').update(await fs.readFile(path.join(DIST, f))).digest('hex').slice(0, 10);
const vMachine = await ver('js/machine.js');
let appJs = await fs.readFile(path.join(DIST, 'app.js'), 'utf8');
appJs = appJs.replace("import('./js/machine.js')", `import('./js/machine.js?v=${vMachine}')`);
appJs = appJs.replace("import('./js/goals.js')", `import('./js/goals.js?v=${await ver('js/goals.js')}')`);
await fs.writeFile(path.join(DIST, 'app.js'), appJs);
let html = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
for (const f of ['app.css', 'app.js', 'data.js']) html = html.replace(new RegExp(`(href|src)="${f.replace('.', '\\.')}"`, 'g'), `$1="${f}?v=${await ver(f)}"`);
await fs.writeFile(path.join(DIST, 'index.html'), html);
// One small page per birthday and product version for the X post: X reads its preview picture from here,
// and a visitor who opens it lands on the machine with that date ready.
const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DIM = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SITE = 'https://cristiano.merosx.com';
let pages = 0;
for (let m = 1; m <= 12; m++) for (let d = 1; d <= DIM[m - 1]; d++) for (const v of ['t', 'h', 'p']) {
  const code = String(m).padStart(2, '0') + String(d).padStart(2, '0') + '-' + v;
  const img = `img/og/${code}.webp`;
  try { await fs.access(path.join(DIST, img)); } catch { continue; }
  const title = `هدف كريستيانو في يوم ميلاد ${d} ${MON[m - 1]} · CRISTIANO 7 · MEROS`;
  const desc = 'اكتشف هدف كريستيانو في يوم ميلادك عبر آلة الألف هدف من ميروس. كولكشن CRISTIANO 7 حصرياً لدى ميروس.';
  const to = `/?bd=${code.slice(0, 4)}&v=${v}#bd`;
  const page = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><link rel="canonical" href="${SITE}/d/${code}/">
<meta property="og:type" content="website"><meta property="og:site_name" content="MEROS"><meta property="og:url" content="${SITE}/d/${code}/"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${SITE}/${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="بطاقة هدف كريستيانو في يوم ميلاد ${d} ${MON[m - 1]}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:site" content="@MerosFrame"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${SITE}/${img}">
<meta http-equiv="refresh" content="0;url=${to}"><script>location.replace(${JSON.stringify(to)})</script></head>
<body style="background:#08090a;color:#f3eee5;font-family:sans-serif;text-align:center;padding:40px"><a href="${to}" style="color:#e2c48f">${title}</a></body></html>`;
  await fs.mkdir(path.join(DIST, 'd', code), { recursive: true });
  await fs.writeFile(path.join(DIST, 'd', code, 'index.html'), page); pages++;
}
console.log('birthday share pages:', pages);
const n = async d => (await fs.readdir(path.join(DIST, d), { recursive: true })).length;
console.log(`site/dist ready: img ${await n('img')}, video ${await n('video')}, fonts ${await n('fonts')}`);
