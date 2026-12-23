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
const n = async d => (await fs.readdir(path.join(DIST, d), { recursive: true })).length;
console.log(`site/dist ready: img ${await n('img')}, video ${await n('video')}, fonts ${await n('fonts')}`);
