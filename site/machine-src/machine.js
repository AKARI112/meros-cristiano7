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
    if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; this.ctx = new C(); const c = this.ctx; this.out = c.createGain(); this.out.gain.value = .9; const comp = c.createDynamicsCompressor(); this.out.connect(comp); comp.connect(c.destination); const n = c.sampleRate; this.noise = c.createBuffer(1, n, n); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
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
  const cell = 256, cw = cell * 10, ch = 256, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, ch); grd.addColorStop(0, '#0b0b0c'); grd.addColorStop(.5, '#1d1d20'); grd.addColorStop(1, '#0b0b0c');
  g.fillStyle = grd; g.fillRect(0, 0, cw, ch);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 200px LamaX, "Lama Sans", sans-serif';
  for (let d = 0; d < 10; d++) {
    const x = (d + .5) * cell;
    g.save(); g.translate(x, ch / 2); g.rotate(rot); g.scale(squash, 1); g.fillStyle = '#f1e9d8'; g.font = '800 230px LamaX, "Lama Sans", sans-serif'; g.fillText(String(d), 0, 14); g.restore();
    g.fillStyle = 'rgba(201,164,106,.4)'; g.fillRect(d * cell - 1, 0, 3, ch);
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
  const COUNT = opts.count ?? 991;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: small ? 'default' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !small; renderer.shadowMap.type = THREE.PCFShadowMap;
  host.prepend(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (raf) cancelAnimationFrame(raf); raf = -1; renderer.domElement.remove(); opts.onLost && opts.onLost(); });
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 100);

  /* materials */
  const gunmetal = new THREE.MeshPhysicalMaterial({ color: 0x18191c, metalness: .85, roughness: .38, clearcoat: .5, clearcoatRoughness: .3 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xc9a46a, metalness: 1, roughness: .22, clearcoat: .3 });
  const darkGold = new THREE.MeshPhysicalMaterial({ color: 0x8a6a3a, metalness: 1, roughness: .4 });
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0xf1ece2, metalness: .05, roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });
  const ruby = new THREE.MeshPhysicalMaterial({ color: 0xc8262e, metalness: .1, roughness: .15, clearcoat: 1, transmission: .0 });
  const black = new THREE.MeshStandardMaterial({ color: 0x050506, roughness: .9 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .05, transparent: true, opacity: .07, envMapIntensity: 1.2, depthWrite: false });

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
    const g = new THREE.CylinderGeometry(R, R, dw, 64, 1, true);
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
  const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .42), new THREE.MeshPhysicalMaterial({ map: plateTexture([['CRISTIANO RONALDO · GOLOS', 54, 82, 600, 10]], 1400, 160), transparent: true, metalness: .6, roughness: .35 }));
  topPlate.position.set(0, wy + fh / 2 + .4, fz + .005); machine.add(topPlate);
  const subPlate = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .34), new THREE.MeshPhysicalMaterial({ map: plateTexture([['/ 1000  ·  MEROS EDIÇÃO Nº 7', 46, 82, 600, 8, '#c9b48e']], 1400, 160), transparent: true, metalness: .4, roughness: .5 }));
  subPlate.position.set(0, wy - fh / 2 - .36, fz + .005); machine.add(subPlate);

  /* rivets */
  const rivetG = new THREE.SphereGeometry(.05, 16, 12);
  [[-W / 2 + .26, H / 2 - .24], [W / 2 - .26, H / 2 - .24], [-W / 2 + .26, -H / 2 + .24], [W / 2 - .26, -H / 2 + .24]].forEach(([x, y]) => { const r = new THREE.Mesh(rivetG, gold); r.position.set(x, y, fz + .01); r.scale.z = .5; machine.add(r); });

  /* plaque slot + plaque */
  const slot = new THREE.Mesh(new THREE.BoxGeometry(2.4, .07, .3), black); slot.position.set(0, -H / 2 + .07, fz - .05); machine.add(slot);
  const plaque = new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.2, .05, 3, .02), new THREE.MeshPhysicalMaterial({ map: plateTexture([['0001 → 0991', 110, 170, 800, 6, '#3a2a14'], ['THE ROAD TO 1000', 54, 300, 600, 12, '#3a2a14']], 1024, 512, '#3a2a14', '#c9a46a'), metalness: .75, roughness: .38 }));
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
      const geo = new THREE.ExtrudeGeometry(shapes, { depth: isStar ? 70 : 90, bevelEnabled: true, bevelThickness: 8, bevelSize: 6, bevelSegments: small ? 1 : 3, curveSegments: small ? 6 : 10 });
      const mesh = new THREE.Mesh(geo, isStar ? ruby : enamel);
      mesh.scale.set(sc, -sc, sc); mesh.position.set(-vb[2] / 2 * sc, vb[3] * sc, isStar ? .02 : -45 * sc);
      mesh.castShadow = true; emblemInner.add(mesh);
    });
  }

  /* floor + lights */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.ShadowMaterial({ opacity: .55 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - .23; floor.receiveShadow = true; rig.add(floor);
  const key = new THREE.SpotLight(0xffe2b8, 60, 30, .5, .6, 1.4); key.position.set(-4, 7, 6); key.target = machine; key.castShadow = true; key.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024); key.shadow.bias = -.0004; scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb8ff, 1.2); rim.position.set(5, 3, -5); scene.add(rim);
  const fill = new THREE.HemisphereLight(0xfff3e0, 0x101012, .35); scene.add(fill);
  const glow = new THREE.PointLight(0xffe7c0, 5, 5, 2); glow.position.set(0, wy + .9, fz + .9); scene.add(glow);

  /* camera fit */
  const box = new THREE.Box3(new THREE.Vector3(-W / 2 - .3, -H / 2 - .3, -D / 2), new THREE.Vector3(W / 2 + .5, H / 2 + 2.15, D / 2));
  const center = box.getCenter(new THREE.Vector3());
  function fit() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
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
  async function press() {
    if (busy) return; busy = true;
    const hasSound = sfx.ok(); audible = hasSound;
    const t = hasSound ? sfx.ctx.currentTime : 0;
    if (hasSound) sfx.clack(t);
    n = COUNT;
    // crank one turn, drums spin full revolutions with a stagger and land on 0991 again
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
    opts.onPlaque && opts.onPlaque();
  }
  async function retract() {
    if (!plaqueOut || busy) return; busy = true;
    if (sfx.ctx) sfx.slide(sfx.ctx.currentTime, .6);
    await animate(RM ? 10 : 650, q => { const e = 1 - easeIO(q); plaque.position.y = -H / 2 + .1 - e * 1.05; plaque.position.z = fz - .05 + e * .55; plaque.rotation.x = -e * .22; });
    plaque.visible = false; plaqueOut = false; busy = false;
    if (sfx.ctx) sfx.clack(sfx.ctx.currentTime);
  }

  /* pointer: tilt, drag to turn, click to press */
  let tx = 0, ty = 0, yaw = 0, pitch = 0, dragYaw = 0, drag = null, moved = 0;
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y'; el.style.cursor = 'pointer';
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2;
    if (drag && e.pointerType === 'mouse') { const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); dragYaw = Math.max(-.7, Math.min(.7, drag.y0 + dx / r.width * 2.2)); }
    else if (drag) { const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); dragYaw = Math.max(-.6, Math.min(.6, drag.y0 + dx / r.width * 2)); }
  });
  el.addEventListener('pointerleave', () => { tx = ty = 0; });
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y0: dragYaw }; moved = 0; });
  addEventListener('pointerup', () => { if (drag && moved < 6) { plaqueOut ? (opts.onAgain ? opts.onAgain() : null) : press(); } drag = null; });

  /* loop, only while on screen */
  let visible = false, raf = 0;
  const t0c = performance.now(); const clock = { getElapsedTime: () => (performance.now() - t0c) / 1000, start() {} };
  function frame(now) {
    raf = requestAnimationFrame(frame);
    for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i], q = Math.min(1, (now - a.t0) / a.dur); a.fn(q); if (q >= 1) { anims.splice(i, 1); a.done(); } }
    const t = clock.getElapsedTime();
    if (!drag) dragYaw *= .985;
    yaw += ((RM ? 0 : tx * .22) + dragYaw - yaw) * .06; pitch += ((RM ? 0 : ty * .08) - pitch) * .06;
    rig.rotation.y = yaw + (RM ? 0 : Math.sin(t * .35) * .05); rig.rotation.x = pitch * .5;
    emblemInner.rotation.y = RM ? 0 : Math.sin(t * .6) * .35;
    emblemInner.position.y = RM ? 0 : Math.sin(t * 1.1) * .03;
    glow.intensity = 4 + Math.sin(t * 2) * .8;
    renderer.render(scene, camera);
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (raf === -1) return;
    if (visible) { if (!raf) { clock.start(); raf = requestAnimationFrame(frame); } roll(); }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: .25 }).observe(host);

  setDrums();
  if (/debug/.test(location.search)) window.__c7 = { THREE, scene, drums, drumMat, drumTex, pane, shade, hair, camera, renderer };
  return { press, retract, roll, get plaqueOut() { return plaqueOut; } };
}
