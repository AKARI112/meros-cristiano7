// Builds the Vercel site for cristiano.merosx.com into site/dist.
// The page lives in site/src; the media (img, video, fonts) is shared with the collection page at the repo root.
import { promises as fs } from 'node:fs';
import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '..'), DIST = path.join(HERE, 'dist');
await fs.rm(DIST, { recursive: true, force: true });
await fs.mkdir(DIST, { recursive: true });
for (const d of ['img', 'video', 'fonts']) await fs.cp(path.join(ROOT, d), path.join(DIST, d), { recursive: true });
await fs.cp(path.join(HERE, 'src'), DIST, { recursive: true });
const n = async d => (await fs.readdir(path.join(DIST, d), { recursive: true })).length;
console.log(`site/dist ready: img ${await n('img')}, video ${await n('video')}, fonts ${await n('fonts')}`);
