// CRISTIANO 7 · the 1000-goal machine. Bundled with esbuild into site/src/js/machine.js
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const ease = t => 1 - Math.pow(1 - t, 4);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ---------- sound: all synthesized, no files ---------- */
class Sfx {
  constructor() { this.ctx = null; }
  ok() {
    if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; this.ctx = new C(); const c = this.ctx; this.out = c.createGain(); this.out.gain.value = .9; const comp = c.createDynamicsCompressor(); this.out.connect(comp); comp.connect(c.destination); this.comp = comp; const n = c.sampleRate; this.noise = c.createBuffer(1, n, n); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return true;
  }
  burst(t, { f = 3200, q = 9, dur = .025, g = .5, type = 'bandpass' } = {}) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; s.playbackRate.value = .8 + Math.random() * .4;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const a = c.createGain(); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .002); a.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(fl); fl.connect(a); a.connect(this.out); s.start(t, Math.random() * .5, dur + .02);
  }
  tone(t, { f = 110, f2 = 55, dur = .35, g = .6, type = 'sine' } = {}) {
    const c = this.ctx, o = c.createOscillator(), a = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .004); a.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(a); a.connect(this.out); o.start(t); o.stop(t + dur + .05);
  }
  tick(t, k = 1) { this.burst(t, { f: 2600 + Math.random() * 900, q: 7, dur: .022, g: .32 * k }); this.burst(t, { f: 900, q: 3, dur: .03, g: .18 * k }); }
  clack(t) { this.burst(t, { f: 1800, q: 4, dur: .06, g: .8 }); this.tone(t, { f: 180, f2: 90, dur: .12, g: .45, type: 'triangle' }); }
  thunk(t) { this.tone(t, { f: 95, f2: 42, dur: .5, g: .9 }); this.burst(t, { f: 420, q: 1.5, dur: .16, g: .5, type: 'lowpass' }); }
  slide(t, dur = .9) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const fl = c.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = 2.2; fl.frequency.setValueAtTime(700, t); fl.frequency.linearRampToValueAtTime(1500, t + dur);
    const a = c.createGain(); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.22, t + .08); a.gain.setValueAtTime(.22, t + dur - .12); a.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(fl); fl.connect(a); a.connect(this.out); s.start(t); s.stop(t + dur + .05);
    for (let i = 0; i < 9; i++) this.burst(t + .05 + i * (dur / 10), { f: 1200 + i * 60, q: 5, dur: .03, g: .12 });
  }
  bell(t) { [880, 1320, 1760].forEach((f, i) => this.tone(t + i * .002, { f, f2: f * .995, dur: 1.6 - i * .4, g: .1 / (i + 1), type: 'sine' })); }
}

/* ---------- textures drawn in canvas, using the page's Lama fonts ---------- */
function drumTexture(renderer, rot = Math.PI / 2, squash = .6) {
  const cell = 400, cw = cell * 10, ch = 400, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, ch); grd.addColorStop(0, '#0b0b0c'); grd.addColorStop(.5, '#1d1d20'); grd.addColorStop(1, '#0b0b0c');
  g.fillStyle = grd; g.fillRect(0, 0, cw, ch);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 200px LamaX, "Lama Sans", sans-serif';
  for (let d = 0; d < 10; d++) {
    const x = (d + .5) * cell;
    g.save(); g.translate(x, ch / 2); g.rotate(rot); g.scale(squash, 1); g.fillStyle = '#f1e9d8'; g.font = '800 360px LamaX, "Lama Sans", sans-serif'; g.fillText(String(d), 0, 22); g.restore();
    g.fillStyle = 'rgba(201,164,106,.4)'; g.fillRect(d * cell - 2, 0, 5, ch);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
function plateTexture(lines, w = 1024, h = 160, color = '#e2c48f', bg = null) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([txt, size, y, weight = 600, spacing = 0, c = color]) => {
    g.fillStyle = c; g.font = `${weight} ${size}px LamaX, sans-serif`;
    if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
    g.fillText(txt, w / 2, y);
  });
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- the machine ---------- */
export function mountMachine(host, opts = {}) {
  const COUNT = opts.count ?? 992;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 2.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  host.prepend(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = -1; renderer.domElement.remove(); opts.onLost && opts.onLost(); });
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  // a photo studio for the metal to reflect: dark walls, a big warm softbox, two tall strip lights and a soft top light.
  // it is rendered once into the environment, so it costs nothing per frame
  function studio() {
    const env = new THREE.Scene();
    const room = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, vertexColors: true }));
    { const pos = room.geometry.attributes.position, col = []; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 20; const v = .09 + Math.max(0, y) * .09; col.push(v * 1.05, v, v * .92); } room.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
    env.add(room);
    const panel = (w, h, c, k, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); return m; };
    panel(7, 4.5, 0xfff1dc, 3.6, -5, 5, 7);      // warm key softbox, front left and high
    panel(16, 5, 0xfff4e6, 1.25, 1, 1.5, 11);    // broad soft light behind the viewer, what the gold faces reflect
    panel(.7, 9, 0xffffff, 7, 8, 1, 3);          // tall strip, right
    panel(.7, 9, 0xf4f0ff, 5, -8.5, 0, -2);      // tall strip, back left, for the rim on the gold edges
    panel(9, 2.2, 0xffffff, 1.6, 0, 9, 0);       // soft top light
    panel(12, 3, 0x2a1d10, 1, 0, -6, 4);         // warm bounce from the floor
    const t = pmrem.fromScene(env, .02).texture; env.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); return t;
  }
  scene.environment = studio();
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 100);

  /* materials */
  const gunmetal = new THREE.MeshPhysicalMaterial({ color: 0x18191c, metalness: .88, roughness: .32, clearcoat: .7, clearcoatRoughness: .14, anisotropy: .55, envMapIntensity: 1.15 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xc9a46a, metalness: 1, roughness: .17, clearcoat: .45, clearcoatRoughness: .08, envMapIntensity: 1.25 });
  const darkGold = new THREE.MeshPhysicalMaterial({ color: 0x8a6a3a, metalness: 1, roughness: .32, anisotropy: .4, envMapIntensity: 1.1 });
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xf1ece2, metalness: .05, roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });
  const ruby = new THREE.MeshPhysicalMaterial({ color: 0xc8262e, metalness: .1, roughness: .15, clearcoat: 1, transmission: .0 });
  const black = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: .9 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .03, transparent: true, opacity: .09, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: .02, depthWrite: false });

  const rig = new THREE.Group(); scene.add(rig);
  const machine = new THREE.Group(); rig.add(machine);

  /* housing */
  const W = 4.8, H = 2.6, D = 2.6;
  const body = new THREE.Mesh(new RoundedBoxGeometry(W, H, .9, 6, .2), gunmetal); body.position.z = -D / 2 + .45; body.castShadow = body.receiveShadow = true; machine.add(body);
  const base = new THREE.Mesh(new RoundedBoxGeometry(W + .34, .26, D + .34, 4, .08), darkGold); base.position.y = -H / 2 - .1; base.castShadow = base.receiveShadow = true; machine.add(base);
  const cap = new THREE.Mesh(new RoundedBoxGeometry(W + .14, .12, D + .14, 4, .05), gold); cap.position.y = H / 2 + .02; machine.add(cap);

  /* window: a gold frame with a dark well behind it */
  const fw = 3.7, fh = .74, wy = .02, fz = D / 2;
  const outer = new THREE.Shape(); { const r = .16, x = -fw / 2 - .16, y = -fh / 2 - .16, w = fw + .32, h = fh + .32; outer.moveTo(x + r, y); outer.lineTo(x + w - r, y); outer.quadraticCurveTo(x + w, y, x + w, y + r); outer.lineTo(x + w, y + h - r); outer.quadraticCurveTo(x + w, y + h, x + w - r, y + h); outer.lineTo(x + r, y + h); outer.quadraticCurveTo(x, y + h, x, y + h - r); outer.lineTo(x, y + r); outer.quadraticCurveTo(x, y, x + r, y); }
  const hole = new THREE.Path(); { const r = .08, x = -fw / 2, y = -fh / 2, w = fw, h = fh; hole.moveTo(x + r, y); hole.lineTo(x + w - r, y); hole.quadraticCurveTo(x + w, y, x + w, y + r); hole.lineTo(x + w, y + h - r); hole.quadraticCurveTo(x + w, y + h, x + w - r, y + h); hole.lineTo(x + r, y + h); hole.quadraticCurveTo(x, y + h, x, y + h - r); hole.lineTo(x, y + r); hole.quadraticCurveTo(x, y, x + r, y); }
  outer.holes.push(hole);
  // hollow front: a thick bezel with the window cut through it, so the drums sit inside a real tunnel
  const face = new THREE.Shape(); { const r = .2, x = -W / 2, y = -H / 2, w = W, h = H; face.moveTo(x + r, y); face.lineTo(x + w - r, y); face.quadraticCurveTo(x + w, y, x + w, y + r); face.lineTo(x + w, y + h - r); face.quadraticCurveTo(x + w, y + h, x + w - r, y + h); face.lineTo(x + r, y + h); face.quadraticCurveTo(x, y + h, x, y + h - r); face.lineTo(x, y + r); face.quadraticCurveTo(x, y, x + r, y); }
  const faceHole = new THREE.Path(); { const x = -fw / 2, y = wy - fh / 2, w = fw, h = fh; faceHole.moveTo(x, y); faceHole.lineTo(x + w, y); faceHole.lineTo(x + w, y + h); faceHole.lineTo(x, y + h); faceHole.lineTo(x, y); }
  face.holes.push(faceHole);
  const bezelDepth = fz - (-D / 2 + .9) - .06;
  const bezel = new THREE.Mesh(new THREE.ExtrudeGeometry(face, { depth: bezelDepth, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 4, curveSegments: 16 }), gunmetal);
  bezel.position.z = -D / 2 + .9 - .02; bezel.castShadow = bezel.receiveShadow = true; machine.add(bezel);
  const winFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: .09, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 12 }), gold);
  winFrame.position.set(0, wy, fz - .02); winFrame.castShadow = true; machine.add(winFrame);
  const well = new THREE.Mesh(new THREE.BoxGeometry(fw + .2, fh + .2, .04), black); well.position.set(0, wy, -D / 2 + .92); machine.add(well);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), glass);  pane.position.set(0, wy, fz + .05); machine.add(pane);

  /* four drums: 0 9 9 1 */
  const drumTex = drumTexture(renderer);
  const drumMat = new THREE.MeshStandardMaterial({ map: drumTex, roughness: .55, metalness: .15 });
  const sideMat = new THREE.MeshPhysicalMaterial({ color: 0x9a7a48, metalness: 1, roughness: .3 });
  const R = .75, dw = .78, gap = .1, drums = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.CylinderGeometry(R, R, dw, 128, 1, true);
    const m = new THREE.Mesh(g, drumMat);
    const pivot = new THREE.Group(); pivot.position.set((i - 1.5) * (dw + gap), wy, fz - R - .08);
    m.rotation.z = Math.PI / 2; pivot.add(m);
    [-1, 1].forEach(s => { const disc = new THREE.Mesh(new THREE.CylinderGeometry(R + .02, R + .02, .03, 64), sideMat); disc.rotation.z = Math.PI / 2; disc.position.x = s * (dw / 2 + .015); pivot.add(disc); });
    machine.add(pivot); drums.push(pivot);
  }
  // shading strips top/bottom of window, sells the depth of the drums
  const shadeTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,.95)'); gr.addColorStop(.28, 'rgba(0,0,0,0)'); gr.addColorStop(.72, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.95)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); return t; })();
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false }));
  shade.position.set(0, wy, fz + .01); machine.add(shade);
  // indicator hairline across the window
  const hair = new THREE.Mesh(new THREE.BoxGeometry(fw + .1, .012, .01), new THREE.MeshBasicMaterial({ color: 0xc8262e, transparent: true, opacity: .55 }));
  hair.position.set(0, wy, fz + .06); machine.add(hair);

  /* engraved plates */
  const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .42), new THREE.MeshPhysicalMaterial({ map: plateTexture([['CRISTIANO RONALDO · GOLOS', 108, 164, 600, 20]], 2800, 320), transparent: true, metalness: .6, roughness: .35 }));
  topPlate.position.set(0, wy + fh / 2 + .4, fz + .005); machine.add(topPlate);
  const subPlate = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .34), new THREE.MeshPhysicalMaterial({ map: plateTexture([['/ 1000  ·  MEROS EDIÇÃO Nº 7', 92, 164, 600, 16, '#c9b48e']], 2800, 320), transparent: true, metalness: .4, roughness: .5 }));
  subPlate.position.set(0, wy - fh / 2 - .29, fz + .005); machine.add(subPlate);

  /* MEROS: the logo and name carved into the face, and the maker's line carved into the side */
  // a mask (white where the metal is cut) becomes a recess: dark floor, shadow under the top edge, light on the bottom lip
  function carve(w, h, drawMask, floor, cb) {
    const mk = document.createElement('canvas'); mk.width = w; mk.height = h; drawMask(mk.getContext('2d'));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const d = Math.max(3, Math.round(h * .03));
    g.drawImage(mk, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = floor; g.fillRect(0, 0, w, h);
    const edge = (dy, color, a) => { const t = document.createElement('canvas'); t.width = w; t.height = h; const tg = t.getContext('2d'); tg.fillStyle = color; tg.fillRect(0, 0, w, h); tg.globalCompositeOperation = 'destination-out'; tg.drawImage(mk, 0, dy); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.drawImage(t, 0, 0); g.globalAlpha = 1; };
    edge(d, '#000', .85); edge(-Math.ceil(d * .6), '#fff1cf', .55);
    const bump = document.createElement('canvas'); bump.width = w; bump.height = h; const bg = bump.getContext('2d'); bg.fillStyle = '#fff'; bg.fillRect(0, 0, w, h); bg.filter = 'blur(' + Math.max(1, d * .5) + 'px) invert(1)'; bg.drawImage(mk, 0, 0);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    cb(map, new THREE.CanvasTexture(bump));
  }
  const carvedMat = new THREE.MeshPhysicalMaterial({ transparent: true, metalness: .85, roughness: .32, bumpScale: 2.5, depthWrite: false });
  const logoPlane = new THREE.Mesh(new THREE.PlaneGeometry(.72, .72 * 304 / 1228.8), carvedMat); logoPlane.visible = false;
  logoPlane.position.set(0, -H / 2 + .33, fz + .004); machine.add(logoPlane);
  if (opts.logoSVG) {
    const img = new Image();
    img.onload = () => carve(2048, Math.round(2048 * 304 / 1228.8), g => g.drawImage(img, 0, 0, g.canvas.width, g.canvas.height), '#b48a4a', (map, bump) => { carvedMat.map = map; carvedMat.bumpMap = bump; carvedMat.alphaMap = null; carvedMat.needsUpdate = true; logoPlane.visible = true; });
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(opts.logoSVG);
  }
  carve(2400, 160, g => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 52px LamaX, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '2px'; g.fillText('MerosX.com 2026 ® All design and concept rights reserved.', 1200, 84, 2240); }, '#a8885a', (map, bump) => {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .14), new THREE.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 2, transparent: true, metalness: .85, roughness: .35, depthWrite: false }));
    side.rotation.y = Math.PI / 2; side.position.set(W / 2 + .058, -H / 2 + .3, .2); machine.add(side);
  });
  // keep the existing maker credit on the front corner
  carve(2400, 160, g => { g.fillStyle = '#fff'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '600 64px LamaX, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '4px'; g.fillText('Made & Designed by MEROS  ·  MerosX.com', 2380, 84); }, '#d2b07a', (map, bump) => {
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .127), new THREE.MeshPhysicalMaterial({ map, bumpMap: bump, bumpScale: 2, emissive: 0x2a1d0a, transparent: true, metalness: .85, roughness: .35, depthWrite: false }));
    tag.position.set(W / 2 - .36 - .95, -H / 2 + .21, fz + .004); machine.add(tag);
  });

  /* rivets */
  const rivetG = new THREE.SphereGeometry(.05, 16, 12);
  [[-W / 2 + .26, H / 2 - .24], [W / 2 - .26, H / 2 - .24], [-W / 2 + .26, -H / 2 + .24], [W / 2 - .26, -H / 2 + .24]].forEach(([x, y]) => { const r = new THREE.Mesh(rivetG, gold); r.position.set(x, y, fz + .01); r.scale.z = .5; machine.add(r); });

  /* plaque slot + plaque */
  const slot = new THREE.Mesh(new THREE.BoxGeometry(2.4, .07, .3), black); slot.position.set(0, -H / 2 + .07, fz - .05); machine.add(slot);
  const plaque = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.2, .05, 3, .02), new THREE.MeshPhysicalMaterial({ map: plateTexture([['MEROS · EDIÇÃO Nº 7', 64, 150, 600, 18, '#4a3416'], ['0001 → 0992', 230, 470, 800, 10, '#2c1f0e'], ['THE ROAD TO 1000', 92, 720, 600, 24, '#4a3416'], ['CRISTIANO RONALDO', 64, 860, 600, 20, '#5a3f18']], 2048, 1024, '#3a2a14', '#c9a46a'), metalness: .75, roughness: .38 }));
  plaque.position.set(0, -H / 2 + .1, fz - .05); plaque.visible = false; machine.add(plaque);

  /* crank on the right side */
  const crank = new THREE.Group(); crank.position.set(W / 2 + .06, wy, 0); machine.add(crank);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .12, 40), gold); hub.rotation.z = Math.PI / 2; crank.add(hub);
  const arm = new THREE.Mesh(new RoundedBoxGeometry(.08, .9, .12, 3, .03), gold); arm.position.set(.1, .38, 0); crank.add(arm);
  const knob = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .34, 24), new THREE.MeshPhysicalMaterial({ color: 0x0d0d0e, roughness: .25, clearcoat: 1 })); knob.rotation.z = Math.PI / 2; knob.position.set(.26, .78, 0); crank.add(knob);

  /* the collection's 7 emblem, extruded from the traced vector */
  const emblem = new THREE.Group(); machine.add(emblem);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(.62, .72, .16, 64), gold); plinth.position.y = H / 2 + .16; machine.add(plinth);
  const plinth2 = new THREE.Mesh(new THREE.CylinderGeometry(.48, .52, .08, 64), darkGold); plinth2.position.y = H / 2 + .27; machine.add(plinth2);
  emblem.position.set(0, H / 2 + .31, 0);
  const emblemInner = new THREE.Group(); emblem.add(emblemInner);
  if (opts.markSVG) {
    const data = new SVGLoader().parse(opts.markSVG);
    const vb = (opts.markSVG.match(/viewBox="([\d.\s-]+)"/) || [, '0 0 1140 1320'])[1].split(/\s+/).map(Number);
    const sc = 1.75 / vb[3];
    data.paths.forEach(p => {
      const isStar = (p.userData?.node?.id || '').includes('star');
      const shapes = p.toShapes(true);
      const geo = new THREE.ExtrudeGeometry(shapes, { depth: isStar ? 70 : 90, bevelEnabled: true, bevelThickness: 8, bevelSize: 6, bevelSegments: 4, curveSegments: 18 });
      const mesh = new THREE.Mesh(geo, isStar ? ruby : enamel);
      mesh.scale.set(sc, -sc, sc); mesh.position.set(-vb[2] / 2 * sc, vb[3] * sc, isStar ? .02 : -45 * sc);
      mesh.castShadow = true; emblemInner.add(mesh);
    });
  }

  /* floor + lights */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.ShadowMaterial({ opacity: .55 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - .23; floor.receiveShadow = true; rig.add(floor);
  const key = new THREE.SpotLight(0xffe2b8, 60, 30, .5, .6, 1.4); key.position.set(-4, 7, 6); key.target = machine; key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb8ff, 1.2); rim.position.set(5, 3, -5); scene.add(rim);
  const fill = new THREE.HemisphereLight(0xfff3e0, 0x101012, .35); scene.add(fill);
  const glow = new THREE.PointLight(0xffe7c0, 5, 5, 2); glow.position.set(0, wy + .9, fz + .9); scene.add(glow);

  /* camera fit */
  const box = new THREE.Box3(new THREE.Vector3(-W / 2 - .3, -H / 2 - .3, -D / 2), new THREE.Vector3(W / 2 + .5, H / 2 + 2.15, D / 2));
  const center = box.getCenter(new THREE.Vector3());
  let wingQ = 0, focusQ = 0; // wingQ: 0 closed, 1 open (hinge, turn, camera). focusQ: camera closed in on the wing
  function fit() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; frameCam();
  }
  let plaqueQ = 0;
  function frameCam() {
    if (!camera.aspect) return;
    box.min.set(-W / 2 - .3 - wingQ * 1.95, -H / 2 - .3 - Math.max(wingQ * 1.05, plaqueQ * 2.1), -D / 2); box.max.set(W / 2 + .5, H / 2 + 2.15, D / 2);
    // on a narrow screen, close in on the wing while the date is being set, so the keys are big enough for a finger
    if (focusQ > 0) { const f = focusQ; box.min.x += ((-W / 2 - 2.05) - box.min.x) * f; box.max.x += ((-W / 2 + .35) - box.max.x) * f; box.min.y += (-1.3 - box.min.y) * f; box.max.y += (1.3 - box.max.y) * f; }
    box.getCenter(center);
    const size = box.getSize(new THREE.Vector3());
    const vFov = camera.fov * Math.PI / 180, hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const dist = Math.max((size.y * 1.08) / 2 / Math.tan(vFov / 2), (size.x * 1.08) / 2 / Math.tan(hFov / 2)) + D;
    camera.position.set(center.x, center.y + .5, center.z + dist); camera.lookAt(center.x, center.y - .05, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(fit).observe(host); fit();

  /* odometer state */
  const sfx = new Sfx();
  let n = 0, target = COUNT, spinExtra = [0, 0, 0, 0];
  const angleFor = v => v / 10 * TAU;
  const DIR = 1, OFF = Math.PI / 10;
  let lastShown = [-1, -1, -1, -1];
  function setDrums() {
    const vals = [];
    for (let k = 0; k < 4; k++) {
      const p = Math.pow(10, k);
      let v;
      if (k === 0) v = n;
      else { const rem = n % p; const f = Math.min(1, Math.max(0, rem - (p - 1))); v = Math.floor(n / p) + f; }
      v += spinExtra[k] * 10;
      vals[k] = v;
      drums[3 - k].rotation.x = DIR * angleFor(v) + OFF;
    }
    if (sfx.ctx && audible) {
      for (let k = 0; k < 4; k++) { const s = Math.floor(vals[k] + .5); if (lastShown[k] !== -1 && s !== lastShown[k]) sfx.tick(sfx.ctx.currentTime, k === 0 ? .7 : 1); lastShown[k] = s; }
    } else lastShown = vals.map(v => Math.floor(v + .5));
  }
  let audible = false;

  /* animation queue */
  const anims = [];
  const animate = (dur, fn, done) => new Promise(res => anims.push({ t0: performance.now(), dur, fn, done: () => { done && done(); res(); } }));

  let rolled = false;
  function roll() {
    if (rolled) return; rolled = true;
    if (RM) { n = COUNT; setDrums(); return; }
    animate(3400, q => { n = Math.round(ease(q) * COUNT * 1000) / 1000; setDrums(); });
  }

  let busy = false, plaqueOut = false;
  async function press(quiet) {
    if (busy) return; busy = true;
    const hasSound = sfx.ok(); audible = hasSound;
    const t = hasSound ? sfx.ctx.currentTime : 0;
    if (hasSound) sfx.clack(t);
    n = COUNT;
    // crank one turn, drums spin full revolutions with a stagger and land on 0992 again
    const from = crank.rotation.x;
    animate(1400, q => { crank.rotation.x = from - easeIO(q) * TAU; });
    const turns = [1, 2, 3, 4];
    await animate(RM ? 10 : 1700, q => { for (let k = 0; k < 4; k++) { const qq = Math.min(1, Math.max(0, (q - k * .08) / (1 - .24))); spinExtra[k] = easeIO(qq) * turns[k]; } setDrums(); });
    spinExtra = [0, 0, 0, 0]; setDrums();
    if (hasSound) sfx.thunk(sfx.ctx.currentTime);
    machine.position.y = -.03; animate(260, q => { machine.position.y = -.03 * (1 - ease(q)); });
    // plaque slides out of the slot
    plaque.visible = true;
    if (hasSound) sfx.slide(sfx.ctx.currentTime + .05, .9);
    await animate(RM ? 10 : 950, q => { const e = easeIO(q); plaque.position.y = -H / 2 + .1 - e * 1.05; plaque.position.z = fz - .05 + e * .55; plaque.rotation.x = -e * .22; });
    if (hasSound) sfx.bell(sfx.ctx.currentTime);
    plaqueOut = true; busy = false; audible = false;
    if (!quiet) opts.onPlaque && opts.onPlaque();
  }
  async function retract() {
    if (!plaqueOut || busy) return; busy = true;
    if (sfx.ctx) sfx.slide(sfx.ctx.currentTime, .6);
    await animate(RM ? 10 : 650, q => { const e = 1 - easeIO(q); plaque.position.y = -H / 2 + .1 - e * 1.05; plaque.position.z = fz - .05 + e * .55; plaque.rotation.x = -e * .22; });
    plaque.visible = false; plaqueOut = false; busy = false;
    if (sfx.ctx) sfx.clack(sfx.ctx.currentTime);
  }


  /* ---------- the birthday wing: a hinged module on the left with two drums (day, month) and a ruby key ---------- */
  const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function labelDrum(labels, { cell = 300, ch = 400, font = '800 230px LamaX, sans-serif', squash = .62, dy = 16 } = {}) {
    const N = labels.length, cv = document.createElement('canvas'); cv.width = cell * N; cv.height = ch; const g = cv.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, ch); grd.addColorStop(0, '#0b0b0c'); grd.addColorStop(.5, '#1f1e21'); grd.addColorStop(1, '#0b0b0c');
    g.fillStyle = grd; g.fillRect(0, 0, cv.width, ch);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    labels.forEach((s, d) => {
      g.save(); g.translate((d + .5) * cell, ch / 2); g.rotate(Math.PI / 2); g.scale(squash, 1); g.fillStyle = '#f1e9d8'; g.font = font; g.direction = /[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr'; g.fillText(s, 0, dy); g.restore();
      g.fillStyle = 'rgba(201,164,106,.4)'; g.fillRect(d * cell - 2, 0, 4, ch);
    });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
  }
  const rr = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const wing = new THREE.Group(); wing.position.set(-W / 2 - .03, 0, fz - .46); wing.rotation.y = -Math.PI / 2; machine.add(wing);
  const WW = 1.74, WH = 2.14, WD = .44, WX = -WW / 2 - .02, winW = 1.4, winH = .6, winY = .1;
  const wingShape = rr(WW, WH, .16); { const h = new THREE.Path(), x = -winW / 2, y = winY - winH / 2; h.moveTo(x, y); h.lineTo(x + winW, y); h.lineTo(x + winW, y + winH); h.lineTo(x, y + winH); h.lineTo(x, y); wingShape.holes.push(h); }
  const wingBody = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: WD, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 3, curveSegments: 12 }), gunmetal);
  wingBody.position.x = WX; wingBody.castShadow = wingBody.receiveShadow = true; wing.add(wingBody);
  const wingBack = new THREE.Mesh(new THREE.BoxGeometry(winW + .1, winH + .1, .03), black); wingBack.position.set(WX, winY, .05); wing.add(wingBack);
  const wf = rr(winW + .2, winH + .2, .07); wf.holes.push((() => { const p = new THREE.Path(), x = -winW / 2, y = -winH / 2; p.moveTo(x, y); p.lineTo(x + winW, y); p.lineTo(x + winW, y + winH); p.lineTo(x, y + winH); p.lineTo(x, y); return p; })());
  const wingFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(wf, { depth: .05, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2, curveSegments: 8 }), gold);
  wingFrame.position.set(WX, winY, WD + .04); wing.add(wingFrame);
  // gold hinge barrel on the edge it turns on
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, WH * .86, 24), gold); hinge.position.set(-.01, 0, WD * .5); wing.add(hinge);
  // the two drums: month on the left, day on the right, so it reads «12 يونيو» from right to left
  const bR = .44, monthW = .8, dayW = .5, gapW = .06;
  const monthX = WX - winW / 2 + .02 + monthW / 2, dayX = WX + winW / 2 - .02 - dayW / 2;
  const digTex = labelDrum(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], { cell: 300, ch: 300, font: '800 270px LamaX, sans-serif', squash: .62, dy: 14 });
  const monTex = labelDrum(MONTHS_AR, { cell: 300, ch: 800, font: '700 190px Lama, "Lama Sans", sans-serif', squash: .62, dy: 0 });
  function bdDrum(tex, w, x) {
    const p = new THREE.Group(); p.position.set(x, winY, WD - bR - .06);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(bR, bR, w, 96, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: .55, metalness: .15 })); m.rotation.z = Math.PI / 2; p.add(m);
    [-1, 1].forEach(s => { const d = new THREE.Mesh(new THREE.CylinderGeometry(bR + .015, bR + .015, .02, 48), sideMat); d.rotation.z = Math.PI / 2; d.position.x = s * (w / 2 + .01); p.add(d); });
    wing.add(p); return p;
  }
  const keyX = (monthX + dayX) / 2; // the ruby key sits midway between the month's and the day's arrows
  const dw2 = (dayW - .03) / 2, dayT = bdDrum(digTex, dw2, dayX - dw2 / 2 - .015), dayU = bdDrum(digTex, dw2, dayX + dw2 / 2 + .015), monDrum = bdDrum(monTex, monthW, monthX);
  const wShade = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false })); wShade.position.set(WX, winY, WD + .045); wing.add(wShade);
  const wHair = new THREE.Mesh(new THREE.BoxGeometry(winW + .06, .01, .01), hair.material); wHair.position.set(WX, winY, WD + .07); wing.add(wHair);
  const wPane = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), glass); wPane.position.set(WX, winY, WD + .08); wing.add(wPane);
  // engraved title and the key's label
  const wTitle = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .3), new THREE.MeshPhysicalMaterial({ map: plateTexture([['هدفه في يوم ميلادك', 92, 92, 600, 0], ['O TEU DIA · O GOLO DELE', 44, 196, 600, 14, '#b89a68']], 1600, 320), transparent: true, metalness: .6, roughness: .35 }));
  wTitle.position.set(WX, .84, WD + .055); wing.add(wTitle);
  const wKeyLab = new THREE.Mesh(new THREE.PlaneGeometry(.7, .082), new THREE.MeshPhysicalMaterial({ map: plateTexture([['اضغط الزر الأحمر', 74, 80, 600, 0, '#c9b48e']], 1600, 180), transparent: true, metalness: .5, roughness: .4 }));
  wKeyLab.position.set(keyX, -.81, WD + .055); wing.add(wKeyLab);
  // up and down keys for each drum, with generous invisible hit areas for fingers
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
  const chevG = (() => { const s = new THREE.Shape(); s.moveTo(-.09, 0); s.lineTo(0, .075); s.lineTo(.09, 0); s.lineTo(.06, 0); s.lineTo(0, .045); s.lineTo(-.06, 0); s.lineTo(-.09, 0); return new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: true, bevelThickness: .012, bevelSize: .01, bevelSegments: 2 }); })();
  const hits = [];
  function chevron(x, up, act) {
    const g = new THREE.Group(); g.position.set(x, up ? winY + winH / 2 + .17 : winY - winH / 2 - .17, WD + .06); wing.add(g);
    const c = new THREE.Mesh(chevG, gold); c.position.y = up ? -.035 : .035; if (!up) c.rotation.z = Math.PI; c.castShadow = true; g.add(c);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.12, .012, 8, 40), darkGold); g.add(ring);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(x === dayX ? .46 : .62, .3), hitMat); hit.position.z = .03; hit.userData.act = act; g.add(hit); hits.push(hit);
    hit.userData.btn = g; return g;
  }
  const chDayUp = chevron(dayX, true, 'd+'), chDayDn = chevron(dayX, false, 'd-'), chMonUp = chevron(monthX, true, 'm+'), chMonDn = chevron(monthX, false, 'm-');
  // tap a drum to type the number instead
  // a soft glass reflection across both windows
  const sheenTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 512, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.34, 'rgba(255,255,255,0)'); gr.addColorStop(.42, 'rgba(255,248,230,.55)'); gr.addColorStop(.47, 'rgba(255,248,230,.12)'); gr.addColorStop(.55, 'rgba(255,248,230,.32)'); gr.addColorStop(.6, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const sheenMat = new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending });
  const sheen1 = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), sheenMat); sheen1.position.set(0, wy, fz + .062); machine.add(sheen1);
  const sheen2 = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), sheenMat); sheen2.position.set(WX, winY, WD + .085); wing.add(sheen2);
  // the ruby key
  const keyG = new THREE.Group(); keyG.position.set(keyX, -.62, WD + .06); wing.add(keyG);
  const keyRing = new THREE.Mesh(new THREE.CylinderGeometry(.115, .128, .05, 48), gold); keyRing.rotation.x = Math.PI / 2; keyRing.castShadow = true; keyG.add(keyRing);
  const keyCap = new THREE.Mesh(new THREE.CylinderGeometry(.084, .084, .06, 48), ruby); keyCap.rotation.x = Math.PI / 2; keyCap.position.z = .04; keyG.add(keyCap);
  const keyHit = new THREE.Mesh(new THREE.PlaneGeometry(.44, .3), hitMat); keyHit.position.z = .1; keyHit.userData.act = 'go'; keyG.add(keyHit); hits.push(keyHit);
  const wingHit = new THREE.Mesh(new THREE.BoxGeometry(WW + .1, WH + .1, WD + .1), hitMat); wingHit.position.set(WX, 0, WD / 2); wingHit.userData.act = 'open'; wing.add(wingHit);
  const keyLight = new THREE.PointLight(0xff4a52, 0, 1.2, 2); keyLight.position.set(keyX, -.62, WD + .35); wing.add(keyLight);

  const bd = { open: false, day: 4, month: 1, dayV: 5, monV: 1, busy: false, shown: false };
  const bdAngle = (v, N) => DIR * (v / N * TAU) + Math.PI / N;
  function bdSet() {
    // the day reads on two digit drums; the tens drum turns only as the units pass 9, like the main counter
    const v = bd.dayV, u = v % 10, f = Math.min(1, Math.max(0, u - 9)), t = Math.floor(v / 10) + f;
    dayU.rotation.x = bdAngle(v, 10); dayT.rotation.x = bdAngle(t, 10); monDrum.rotation.x = bdAngle(bd.monV, 12);
  }
  bdSet();
  function bdTo(which, to) {
    const key = which === 'd' ? 'dayV' : 'monV', from = bd[key], N = which === 'd' ? 1e9 : 12;
    let d;
    if (which === 'd') d = (to + 1) - from; // the day drums show the number itself, 1 to 31, turning the short way through the digits
    else { d = to - (((from % N) + N) % N); if (d > N / 2) d -= N; if (d < -N / 2) d += N; }
    const start = from, end = from + d, steps = Math.min(12, Math.abs(d));
    if (sfx.ok()) for (let i = 0; i < Math.max(1, steps); i++) sfx.tick(sfx.ctx.currentTime + i * .045, .8);
    return animate(RM ? 10 : Math.min(900, 120 + steps * 40), q => { bd[key] = start + (end - start) * easeIO(q); bdSet(); });
  }
  function bdStep(act) {
    if (bd.busy) return;
    if (narrow() && focusQ < 1 && !anims.length) focusTween(1, 700);
    if (act[0] === 'm') { bd.month = (bd.month + (act[1] === '+' ? 1 : 11)) % 12; bdTo('m', bd.month); if (bd.day >= DAYS_IN[bd.month]) { bd.day = DAYS_IN[bd.month] - 1; bdTo('d', bd.day); } }
    else { const max = DAYS_IN[bd.month]; bd.day = (bd.day + (act[1] === '+' ? 1 : max - 1)) % max; bdTo('d', bd.day); }
    opts.onBirthdayPick && opts.onBirthdayPick(bd.day + 1, bd.month + 1);
  }
  const narrow = () => camera.aspect < 1.1;
  function focusTween(to, dur) { const from = focusQ; return animate(RM ? 10 : dur, q => { focusQ = from + (to - from) * easeIO(q); frameCam(); }); }
  function wingTween(to, dur) {
    const from = wingQ;
    return animate(RM ? 10 : dur, q => { wingQ = from + (to - from) * easeIO(q); wing.rotation.y = -Math.PI / 2 * (1 - wingQ); frameCam(); });
  }
  async function openBirthday() {
    if (bd.open || bd.busy || busy) return; bd.busy = true;
    if (plaqueOut) await retract();
    if (sfx.ok()) { sfx.clack(sfx.ctx.currentTime); sfx.slide(sfx.ctx.currentTime + .05, 1.1); }
    if (narrow()) focusTween(1, 1500);
    await wingTween(1, 1300);
    if (sfx.ctx) sfx.thunk(sfx.ctx.currentTime);
    bd.open = true; bd.busy = false; keyLight.intensity = 1.2;
    opts.onBirthdayOpen && opts.onBirthdayOpen(bd.day + 1, bd.month + 1);
  }
  function plaqueTexture(lines) {
    const w = 2048, h = 1024, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.fillStyle = '#c9a46a'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach(([txt, size, y, weight = 600, spacing = 0, c = '#2c1f0e', fam = 'LamaX']) => {
      g.fillStyle = c; g.font = `${weight} ${size}px ${fam}, sans-serif`; g.direction = /[\u0600-\u06FF]/.test(txt) ? 'rtl' : 'ltr';
      if ('letterSpacing' in g) g.letterSpacing = spacing + 'px';
      g.fillText(txt, w / 2, y, w - 160);
    });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const plaqueMap0 = plaque.material.map;
  async function setYear(v, turns = [2, 3, 4, 5]) {
    const hasSound = sfx.ok(); audible = hasSound;
    if (hasSound) sfx.clack(sfx.ctx.currentTime);
    const from = crank.rotation.x; animate(1400, q => { crank.rotation.x = from - easeIO(q) * TAU; });
    n = v;
    await animate(RM ? 10 : 1900, q => { for (let k = 0; k < 4; k++) { const qq = Math.min(1, Math.max(0, (q - k * .08) / (1 - .24))); spinExtra[k] = easeIO(qq) * turns[k]; } setDrums(); });
    spinExtra = [0, 0, 0, 0]; setDrums(); audible = false;
    if (hasSound) sfx.thunk(sfx.ctx.currentTime);
    machine.position.y = -.03; animate(260, q => { machine.position.y = -.03 * (1 - ease(q)); });
  }
  async function reveal() {
    if (!bd.open || bd.busy || busy) return; bd.busy = true; busy = true;
    const r = opts.onBirthday ? opts.onBirthday(bd.day + 1, bd.month + 1) : null;
    if (!r) { bd.busy = false; busy = false; return; }
    animate(320, q => { keyCap.position.z = .05 - Math.sin(q * Math.PI) * .035; });
    if (plaqueOut) { await animate(RM ? 10 : 500, q => { const e = 1 - easeIO(q); plaque.position.y = -H / 2 + .1 - e * 1.05; plaque.position.z = fz - .05 + e * .55; plaque.rotation.x = -e * .22; }); plaque.visible = false; plaqueOut = false; }
    if (focusQ > 0) await focusTween(0, 900);
    await setYear(r.year);
    if (plaque.material.map !== plaqueMap0) plaque.material.map.dispose();
    plaque.material.map = plaqueTexture(r.plaque); plaque.material.needsUpdate = true;
    plaque.visible = true;
    if (sfx.ctx) sfx.slide(sfx.ctx.currentTime + .05, .9);
    await animate(RM ? 10 : 950, q => { const e = easeIO(q); plaque.position.y = -H / 2 + .1 - e * 1.05; plaque.position.z = fz - .05 + e * .55; plaque.rotation.x = -e * .22; });
    if (sfx.ctx) sfx.bell(sfx.ctx.currentTime);
    plaqueOut = true; bd.shown = true; bd.busy = false; busy = false;
    opts.onBirthdayResult && opts.onBirthdayResult(r);
  }
  async function closeBirthday() {
    if (bd.busy) return; bd.busy = true;
    while (busy) await new Promise(r => setTimeout(r, 80));
    busy = true;
    if (plaqueOut) { if (sfx.ctx) sfx.slide(sfx.ctx.currentTime, .6); await animate(RM ? 10 : 600, q => { const e = 1 - easeIO(q); plaque.position.y = -H / 2 + .1 - e * 1.05; plaque.position.z = fz - .05 + e * .55; plaque.rotation.x = -e * .22; }); plaque.visible = false; plaqueOut = false; }
    if (plaque.material.map !== plaqueMap0) { plaque.material.map.dispose(); plaque.material.map = plaqueMap0; plaque.material.needsUpdate = true; }
    keyLight.intensity = 0; if (focusQ > 0) focusTween(0, 900);
    if (bd.open) { if (sfx.ok()) sfx.slide(sfx.ctx.currentTime, 1); wingTween(0, 1200); }
    if (n !== COUNT) await setYear(COUNT, [1, 2, 3, 4]); else await new Promise(r => setTimeout(r, RM ? 0 : 1200));
    bd.open = false; bd.shown = false; bd.busy = false; busy = false;
  }
  async function replayBirthday(r) {
    while (busy || bd.busy) await new Promise(res => setTimeout(res, 80));
    busy = bd.busy = true;
    plaque.visible = false; plaqueOut = false; plaque.position.set(0, -H / 2 + .1, fz - .05); plaque.rotation.x = 0;
    n = COUNT; setDrums(); wingQ = 1; focusQ = 0; wing.rotation.y = 0; frameCam(); keyLight.intensity = 1.2;
    await new Promise(res => setTimeout(res, 500));
    animate(320, q => { keyCap.position.z = .05 - Math.sin(q * Math.PI) * .035; });
    if (sfx.ctx) sfx.clack(sfx.ctx.currentTime);
    await new Promise(res => setTimeout(res, 300));
    await setYear(r.year);
    if (plaque.material.map !== plaqueMap0) plaque.material.map.dispose();
    plaque.material.map = plaqueTexture(r.plaque); plaque.material.needsUpdate = true; plaque.visible = true;
    if (sfx.ctx) sfx.slide(sfx.ctx.currentTime + .05, .9);
    await animate(RM ? 10 : 950, q => { const e = easeIO(q); plaque.position.y = -H / 2 + .1 - e * 1.05; plaque.position.z = fz - .05 + e * .55; plaque.rotation.x = -e * .22; });
    if (sfx.ctx) sfx.bell(sfx.ctx.currentTime);
    plaqueOut = true; bd.open = true; bd.shown = true; busy = bd.busy = false;
  }
  function pickBirthday(day, month) {
    bd.month = (month - 1 + 12) % 12; bd.day = Math.min(day, DAYS_IN[bd.month]) - 1; bdTo('m', bd.month); bdTo('d', bd.day);
  }

  /* pointer: tilt, drag to turn, click to press */
  let tx = 0, ty = 0, yaw = 0, pitch = 0, dragYaw = 0, drag = null, moved = 0;
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y'; el.style.cursor = 'pointer';
  // a long press or fast taps must not select, highlight or open the phone's menu on the canvas
  el.style.webkitTapHighlightColor = 'transparent'; el.style.userSelect = el.style.webkitUserSelect = 'none'; el.style.webkitTouchCallout = 'none';
  ['contextmenu', 'selectstart', 'dragstart'].forEach(t => el.addEventListener(t, e => e.preventDefault()));
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2;
    if (drag && e.pointerType === 'mouse') { const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); dragYaw = Math.max(-.7, Math.min(.7, drag.y0 + dx / r.width * 2.2)); }
    else if (drag) { const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); dragYaw = Math.max(-.6, Math.min(.6, drag.y0 + dx / r.width * 2)); }
  });
  el.addEventListener('pointerleave', () => { tx = ty = 0; });
  let holdT = 0, holdI = 0, held = false;
  const stopHold = () => { clearTimeout(holdT); clearInterval(holdI); holdT = holdI = 0; };
  el.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y0: dragYaw, cx: e.clientX, cy: e.clientY }; moved = 0; held = false; stopHold();
    if (bd.open && !bd.busy) { const act = hitAt(e.clientX, e.clientY); if (act && /^[dm][+-]$/.test(act)) holdT = setTimeout(() => { held = true; bdStep(act); holdI = setInterval(() => { if (moved < 6) bdStep(act); }, 130); }, 380); }
  });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function hitAt(x, y) {
    const r = el.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const list = bd.open ? hits : [wingHit];
    const h = ray.intersectObjects(list, false)[0]; return h ? h.object.userData.act : null;
  }
  addEventListener('pointerup', () => {
    stopHold();
    if (drag && moved < 6 && !held) {
      const act = hitAt(drag.cx, drag.cy);
      if (bd.open) { if (act === 'go') reveal(); else if (act && act.startsWith('type')) { opts.onBirthdayType && opts.onBirthdayType(bd.day + 1, bd.month + 1, act === 'type-m' ? 'm' : 'd'); } else if (act) bdStep(act); }
      else if (act === 'open') openBirthday();
      else if (opts.canPress && !opts.canPress()) { opts.onLocked && opts.onLocked(); }
      else plaqueOut ? (opts.onAgain ? opts.onAgain() : null) : press();
    }
    drag = null; held = false;
  });
  addEventListener('pointercancel', stopHold);

  /* loop, only while on screen */
  let visible = false, raf = 0;
  const t0c = performance.now(); const clock = { getElapsedTime: () => (performance.now() - t0c) / 1000, start() {} };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i], q = Math.min(1, (now - a.t0) / a.dur); a.fn(q); if (q >= 1) { anims.splice(i, 1); a.done(); } }
    const t = clock.getElapsedTime();
    if (!drag) dragYaw *= .985;
    yaw += ((RM ? 0 : tx * .22) + dragYaw - yaw) * .06; pitch += ((RM ? 0 : ty * .08) - pitch) * .06;
    rig.rotation.y = -.26 + wingQ * .4 + yaw * (1 - wingQ * .7) + (RM ? 0 : Math.sin(t * .35) * .05 * (1 - wingQ)); rig.rotation.x = pitch * .5;
    if (wingQ > .5) keyLight.intensity = bd.open && !bd.shown ? .9 + Math.sin(t * 3.2) * .5 : 0;
    sheenTex.offset.x = (rig.rotation.y + .26) * .35 + (RM ? 0 : Math.sin(t * .3) * .03);
    { const pT = plaque.visible ? 1 : 0; if (Math.abs(pT - plaqueQ) > .002) { plaqueQ += (pT - plaqueQ) * (RM ? 1 : .09); frameCam(); } }
    emblemInner.rotation.y = RM ? 0 : Math.sin(t * .6) * .35;
    emblemInner.position.y = RM ? 0 : Math.sin(t * 1.1) * .03;
    glow.intensity = 4 + Math.sin(t * 2) * .8;
    renderer.render(scene, camera);
    if (onFrame) onFrame(renderer.domElement);
  }
  let onFrame = null, keep = false;
  new IntersectionObserver(es => { const e = es[es.length - 1];
    visible = e.isIntersecting; if (keep) return;
    if (raf === -1) return;
    if (visible) { if (!raf) { clock.start(); raf = requestAnimationFrame(frame); } roll(); }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: .25 }).observe(host);

  setDrums();
  if (/debug/.test(location.search)) window.__c7 = { THREE, scene, drums, drumMat, drumTex, pane, shade, hair, camera, renderer };
  /* for the video export: hand every rendered frame to a recorder, replay the press from a closed machine, and give the sounds as a stream */
  function record(cb) { onFrame = cb; keep = !!cb; tx = ty = 0; dragYaw = 0; if (cb && !raf) raf = requestAnimationFrame(frame); if (!cb && !visible && raf) { cancelAnimationFrame(raf); raf = 0; } }
  async function replay() {
    while (busy) await new Promise(r => setTimeout(r, 80));
    plaque.visible = false; plaqueOut = false; plaque.position.set(0, -H / 2 + .1, fz - .05); plaque.rotation.x = 0;
    await press(true);
  }
  function audioStream() {
    if (!sfx.ok() || !sfx.ctx.createMediaStreamDestination) return null;
    const dest = sfx.ctx.createMediaStreamDestination(); sfx.comp.connect(dest);
    return { stream: dest.stream, stop() { try { sfx.comp.disconnect(dest); } catch (e) {} } };
  }
  // where the wing's controls sit on screen, for the guide callouts drawn over the canvas
  function anchors() {
    const r = el.getBoundingClientRect(), v = new THREE.Vector3();
    const at = o => { o.getWorldPosition(v); v.project(camera); return { x: (v.x + 1) / 2 * r.width, y: (1 - v.y) / 2 * r.height }; };
    const bb = new THREE.Box3().setFromObject(wingBody); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const cx of [bb.min.x, bb.max.x]) for (const cy of [bb.min.y, bb.max.y]) for (const cz of [bb.min.z, bb.max.z]) { v.set(cx, cy, cz).project(camera); const px = (v.x + 1) / 2 * r.width, py = (1 - v.y) / 2 * r.height; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
    return { w: r.width, h: r.height, dayUp: at(chDayUp), dayDn: at(chDayDn), monUp: at(chMonUp), monDn: at(chMonDn), key: at(keyG), wing: { x0, y0, x1, y1 }, open: bd.open && !bd.busy };
  }
  return { anchors, press, retract, roll, record, replay, audioStream, openBirthday, closeBirthday, pickBirthday, reveal, replayBirthday, get plaqueOut() { return plaqueOut; }, get bdOpen() { return bd.open; } };
}

/* ---------- the sphere: collection photos on a spinning shell, MEROS at the core, turning to the 7 ---------- */
const SPH_VERT = `
varying vec2 vUv; varying float vDepth;
void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;
const SPH_FRAG = `
uniform sampler2D uMap; uniform float uHas; uniform vec2 uHalf; uniform float uRad; uniform float uDim; uniform float uOp;
varying vec2 vUv;
float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
void main(){
  vec2 p = (vUv - .5) * 2.0 * uHalf;
  float d = sdRound(p, uHalf, uRad);
  float a = 1.0 - smoothstep(-0.012, 0.0, d);
  vec3 col = mix(vec3(.08,.08,.09), texture2D(uMap, vUv).rgb, uHas);
  float rim = smoothstep(-0.03, -0.006, d) * a;
  col = mix(col, vec3(.89,.77,.56), rim * .55);
  col *= uDim;
  gl_FragColor = vec4(col, a * uOp);
}`;

function shrinkTo(img, max = 512) {
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
}

export function mountSphere(host, opts = {}) {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  host.prepend(renderer.domElement); renderer.domElement.setAttribute('aria-hidden', 'true');
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
  const rig = new THREE.Group(); scene.add(rig);

  const R = 3.3, N = opts.images.length;
  /* core: glass sphere + wire halo + a medallion with MEROS on one face and the 7 on the other */
  const coreR = 1.12;
  const glass = new THREE.Mesh(new THREE.SphereGeometry(coreR, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .08, transparent: true, opacity: .14, envMapIntensity: 1.6, clearcoat: 1, depthWrite: false }));
  scene.add(glass);
  const halo = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(coreR * 1.45, 2)), new THREE.LineBasicMaterial({ color: 0xc9a46a, transparent: true, opacity: .22 }));
  scene.add(halo);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(226,196,143,.55)'); gr.addColorStop(.4, 'rgba(201,164,106,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(5.2, 5.2, 1); scene.add(glow);

  const medal = new THREE.Group(); medal.scale.setScalar(1.3); scene.add(medal);
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xc9a46a, metalness: 1, roughness: .22, clearcoat: .4 });
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xf1ece2, roughness: .25, clearcoat: 1 });
  const ruby = new THREE.MeshPhysicalMaterial({ color: 0xc8262e, roughness: .18, clearcoat: 1 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x101012, metalness: .8, roughness: .35 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .1, 96), dark); disc.rotation.x = Math.PI / 2; medal.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.72, .035, 24, 128), gold); medal.add(ring);
  const addSVG = (svg, height, z, flip, matFor) => {
    const data = new SVGLoader().parse(svg);
    const vb = (svg.match(/viewBox="([\d.\s-]+)"/) || [, '0 0 100 100'])[1].split(/\s+/).map(Number);
    const sc = height / vb[3]; const g = new THREE.Group();
    data.paths.forEach(p => {
      const geo = new THREE.ExtrudeGeometry(p.toShapes(true), { depth: .05 / sc, bevelEnabled: true, bevelThickness: .008 / sc, bevelSize: .005 / sc, bevelSegments: 3, curveSegments: 18 });
      const m = new THREE.Mesh(geo, matFor(p)); m.scale.set(sc, -sc, sc); m.position.set(-(vb[0] + vb[2] / 2) * sc, (vb[1] + vb[3] / 2) * sc, 0); g.add(m);
    });
    g.position.z = z; if (flip) g.rotation.y = Math.PI; medal.add(g); return g;
  };
  if (opts.merosSVG) addSVG(opts.merosSVG, .92, .05, false, () => gold);
  if (opts.markSVG) addSVG(opts.markSVG, .98, -.05, true, p => ((p.userData?.node?.id || '').includes('star') ? ruby : enamel));
  const light = new THREE.PointLight(0xffe7c0, 14, 12, 2); light.position.set(1.5, 2, 4); scene.add(light);
  scene.add(new THREE.HemisphereLight(0xfff3e0, 0x0a0a0c, .6));

  /* nodes on a fibonacci shell, wired to the core */
  const nodes = [], linePos = new Float32Array(N * 6);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xe2c48f, transparent: true, opacity: .28 }));
  lines.geometry.setAttribute('position', new THREE.BufferAttribute(linePos, 3)); rig.add(lines);
  const gold3 = new THREE.Vector3();
  const loader = new THREE.ImageLoader();
  for (let i = 0; i < N; i++) {
    const y = 1 - (i + .5) / N * 2, rr = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
    const dir = new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr);
    const h = small ? 1.05 : .98, w = h * .78;
    const mat = new THREE.ShaderMaterial({ vertexShader: SPH_VERT, fragmentShader: SPH_FRAG, transparent: true, depthWrite: true, side: THREE.DoubleSide,
      uniforms: { uMap: { value: null }, uHas: { value: 0 }, uHalf: { value: new THREE.Vector2(w / 2, h / 2) }, uRad: { value: .06 }, uDim: { value: 1 }, uOp: { value: 0 } } });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.copy(dir).multiplyScalar(R); mesh.userData = { i, dir, base: dir.clone().multiplyScalar(R), pull: 0 };
    rig.add(mesh); nodes.push(mesh);
    loader.load(opts.images[i], img => {
      // cover-crop to the plate's 0.78 ratio, then shrink so phones keep their memory
      const c = shrinkTo(img, small ? 384 : 512), want = .78, have = c.width / c.height;
      const out = document.createElement('canvas'); const ow = have > want ? Math.round(c.height * want) : c.width, oh = have > want ? c.height : Math.round(c.width / want);
      out.width = ow; out.height = oh; out.getContext('2d').drawImage(c, (c.width - ow) / 2, (c.height - oh) * .35, ow, oh, 0, 0, ow, oh);
      const t = new THREE.CanvasTexture(out); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      mat.uniforms.uMap.value = t; mat.uniforms.uHas.value = 1;
    });
  }

  /* camera + resize */
  function fit() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; const need = (R + .75) / Math.tan(camera.fov * Math.PI / 360); camera.position.set(0, 0, camera.aspect < 1 ? need / camera.aspect * .92 : need * 1.02); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); }
  new ResizeObserver(fit).observe(host); fit();

  /* pointer: drag orbit with inertia, hover lifts a plate, click opens it */
  const el = renderer.domElement; el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
  let yaw = 0, pitch = .15, vy = RM ? 0 : .0025, vp = 0, drag = null, moved = 0, hover = -1;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = e => { const r = el.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(nodes, false).find(h => h.object.material.uniforms.uDim.value > .55); return hit ? hit.object.userData.i : -1; };
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw, pitch, t: performance.now() }; moved = 0; el.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => {
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved = Math.max(moved, Math.hypot(dx, dy)); const ny = drag.yaw + dx * .006, np = Math.max(-.9, Math.min(.9, drag.pitch + dy * .004)); vy = ny - yaw; vp = np - pitch; yaw = ny; pitch = np; }
    else if (e.target === el) { hover = pick(e); el.style.cursor = hover >= 0 ? 'pointer' : 'grab'; }
  });
  addEventListener('pointerup', e => { if (!drag) return; el.style.cursor = 'grab'; if (moved < 6) { const i = pick(e); if (i >= 0 && opts.onPick) opts.onPick(i); } drag = null; if (Math.abs(vy) < .0025) vy = RM ? 0 : .0025 * Math.sign(vy || 1); });
  el.addEventListener('pointerleave', () => { hover = -1; });

  /* frame loop, only while on screen */
  const qCam = new THREE.Quaternion(), tmp = new THREE.Vector3(), camDir = new THREE.Vector3();
  let raf = 0; const t0 = performance.now();
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    if (!drag) { yaw += vy; pitch += vp; vp *= .92; if (Math.abs(vy) > .0026) vy *= .96; pitch += (.15 - pitch) * .01; }
    rig.rotation.set(pitch, yaw, 0, 'YXZ');
    halo.rotation.y = -t * .08; halo.rotation.x = t * .03;
    // the medallion turns on its own: MEROS faces you, then the 7
    medal.rotation.y = RM ? 0 : t * .55; medal.position.y = RM ? 0 : Math.sin(t * 1.2) * .04;
    camera.getWorldDirection(camDir);
    qCam.copy(camera.quaternion);
    let li = 0;
    for (const m of nodes) {
      const u = m.userData, target = hover === u.i ? 1 : 0; u.pull += (target - u.pull) * .15;
      m.position.copy(u.base).multiplyScalar(1 + u.pull * .08);
      // face the camera: undo the rig's rotation, then copy the camera's
      m.quaternion.copy(rig.quaternion).invert().multiply(qCam);
      m.scale.setScalar(1 + u.pull * .22);
      m.getWorldPosition(tmp); const facing = tmp.clone().normalize().dot(camDir.clone().negate());
      const dim = .35 + .65 * Math.max(0, (facing + .25) / 1.25);
      m.material.uniforms.uDim.value = dim; m.material.uniforms.uOp.value += ((m.material.uniforms.uHas.value ? 1 : .4) - m.material.uniforms.uOp.value) * .06;
      m.renderOrder = Math.round(dim * 100);
      const k = coreR * 1.02 / R; linePos[li++] = u.base.x * k; linePos[li++] = u.base.y * k; linePos[li++] = u.base.z * k; linePos[li++] = m.position.x; linePos[li++] = m.position.y; linePos[li++] = m.position.z;
    }
    lines.geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  new IntersectionObserver(es => { const e = es[es.length - 1]; if (e.isIntersecting) { if (!raf) raf = requestAnimationFrame(frame); } else if (raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .1 }).observe(host);
  if (/debug/.test(location.search)) window.__orb = { renderer, scene, camera, nodes, medal, rig, get raf() { return raf; } };
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = 0; renderer.domElement.remove(); opts.onLost && opts.onLost(); });
  return {};
}
