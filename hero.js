// The runner: realistic children and animals with real skeletons and recorded movement.
// Models come from models.js. The hero faces +z.
// CREDITS: children and farm animals - Microsoft Rocketbox (MIT licence, (c) Microsoft Corporation);
// Labrador and the animals' gait - "3D models by Feral Motion", feralmotion.itch.io.
// Ground, trees, grass, flowers, bench, lamp, wood, rock and sky - Poly Haven (CC0), polyhaven.com.
// Licence of the Rocketbox characters:
// MIT License
// 
// Copyright (c) 2020 Microsoft
// 
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
// 
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
// 
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
const HEROES = ['girl', 'girl2', 'boy', 'boy2', 'labrador', 'beagle', 'shepherd', 'horse', 'deer', 'goat', 'sheep', 'donkey'];
const SHIRTS = ['#e23d33', '#f2a51d', '#2b7fd0', '#17896b', '#8a4bb8', '#e8679c', '#30363d', '#f4f1ea'];
const isChild = h => /^(girl|boy)/.test(h);
// k: size in the game, fur: [length, density, droop, curl], hat: [size, lift, back, tilt]
const LOOK = {
  girl: { k: 1.2, mask: 'smoothstep(.2, .45, (min(c.r, c.b) - c.g) / hi)', ref: .5 }, girl2: { k: 1.2, mask: 'smoothstep(.04, .16, (c.g - max(c.r, c.b)) / hi)', ref: .13 },
  boy: { k: 1.2, mask: 'smoothstep(.74, .88, (c.b - c.r) / hi) * smoothstep(.6, .45, c.b)', ref: .32 }, boy2: { k: 1.2, mask: 'smoothstep(.8, .9, (c.r - c.b) / hi) * smoothstep(.09, .2, c.r)', ref: .46 },
  labrador: { k: .84, fur: [.012, 230, .5, .1], hat: [.105, 0, 0, 0] }, beagle: { k: 1.75, fur: [.007, 330, .5, .1], hat: [.075, 0, 0, 0] }, shepherd: { k: 1.3, fur: [.02, 210, .7, .15], hat: [.09, 0, 0, 0] },
  horse: { k: .74, fur: [.005, 300, .4, .1], hat: [.13, 0, 0, 0] }, deer: { k: 1.2, fur: [.01, 260, .6, .1], hat: [.075, 0, 0, 0] }, goat: { k: 1.15, fur: [.024, 170, 1, .15], hat: [.08, 0, 0, 0] },
  sheep: { k: 1.05, fur: [.026, 120, .2, .9], hat: [.09, 0, 0, 0] }, donkey: { k: .9, fur: [.014, 210, .6, .15], hat: [.115, 0, 0, 0] },
};
const EYES = { labrador: [1.135, .766], beagle: [.483, .315], shepherd: [.711, .602], horse: [1.757, 1.2], deer: [.645, .888], goat: [.687, .726], sheep: [.924, .59], donkey: [1.173, .98] }; // height and forward position, measured from the side
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const hseg = n => Math.round(n * (LOW ? 1.6 : 2));

// ---- unpacking
const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
function unpack(buf, p) {
  const get = (T, [o, n]) => new T(buf, o, n), P = Float32Array.from(get(Int16Array, p.p), x => x * p.r / 32767), n = P.length / 3;
  const m = p.m.map(q => { const a = new Float32Array(n * 3); if (q) { const id = get(Uint16Array, q.i), d = get(Int16Array, q.d); id.forEach((v, i) => { for (let c = 0; c < 3; c++) a[v * 3 + c] = d[i * 3 + c] * .05 / 32767; }); } return a; });
  return { P, N: Float32Array.from(get(Int8Array, p.n), x => x / 127), U: Float32Array.from(get(Uint16Array, p.uv), x => x / 65535 * (p.u[1] - p.u[0]) + p.u[0]), I: get(Uint16Array, p.i), J: get(Uint8Array, p.si), W: Float32Array.from(get(Uint8Array, p.sw), x => x / 255), m };
}
// Splits every triangle into four and bends the new points onto the curve the normals describe.
function smoother(g) {
  const n = g.P.length / 3, key = new Map(), S = new Float32Array(n * 3), id = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = g.P[i * 3].toFixed(5) + g.P[i * 3 + 1].toFixed(5) + g.P[i * 3 + 2].toFixed(5); if (!key.has(k)) key.set(k, i); const j = id[i] = key.get(k); for (let c = 0; c < 3; c++) S[j * 3 + c] += g.N[i * 3 + c]; }
  for (let i = 0; i < n; i++) { const l = Math.hypot(S[i * 3], S[i * 3 + 1], S[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) S[i * 3 + c] /= l; }
  const P = [...g.P], N = [...g.N], U = [...g.U], J = [...g.J], W = [...g.W], m = g.m.map(a => [...a]), I = [], mid = new Map();
  const half = (a, b) => {
    if (a > b) [a, b] = [b, a]; const k = a * 65536 + b, had = mid.get(k); if (had !== undefined) return had; const at = P.length / 3; mid.set(k, at);
    const sa = id[a] * 3, sb = id[b] * 3, q = [0, 1, 2].map(c => (g.P[a * 3 + c] + g.P[b * 3 + c]) / 2); let da = 0, db = 0; for (let c = 0; c < 3; c++) { da += (q[c] - g.P[a * 3 + c]) * S[sa + c]; db += (q[c] - g.P[b * 3 + c]) * S[sb + c]; }
    for (let c = 0; c < 3; c++) { P.push(q[c] - .375 * (da * S[sa + c] + db * S[sb + c])); N.push(g.N[a * 3 + c] + g.N[b * 3 + c]); } const o = at * 3, l = Math.hypot(N[o], N[o + 1], N[o + 2]) || 1; for (let c = 0; c < 3; c++) N[o + c] /= l;
    U.push((g.U[a * 2] + g.U[b * 2]) / 2, (g.U[a * 2 + 1] + g.U[b * 2 + 1]) / 2); m.forEach((M, i) => { for (let c = 0; c < 3; c++) M.push((g.m[i][a * 3 + c] + g.m[i][b * 3 + c]) / 2); });
    const w = new Map(); for (const v of [a, b]) for (let c = 0; c < 4; c++) { const x = g.W[v * 4 + c]; if (x) w.set(g.J[v * 4 + c], (w.get(g.J[v * 4 + c]) || 0) + x); }
    const top = [...w].sort((x, y) => y[1] - x[1] || x[0] - y[0]).slice(0, 4), s = top.reduce((x, y) => x + y[1], 0) || 1; for (let c = 0; c < 4; c++) { J.push(top[c] ? top[c][0] : 0); W.push(top[c] ? top[c][1] / s : 0); } return at;
  };
  for (let i = 0; i < g.I.length; i += 3) { const [a, b, c] = [g.I[i], g.I[i + 1], g.I[i + 2]], x = half(a, b), y = half(b, c), z = half(c, a); I.push(a, x, z, x, b, y, z, y, c, x, y, z); }
  return { P: new Float32Array(P), N: new Float32Array(N), U: new Float32Array(U), J: new Uint8Array(J), W: new Float32Array(W), m: m.map(a => new Float32Array(a)), I };
}
async function picture(b64, colour, flip) {
  const im = new Image(); im.src = 'data:image/webp;base64,' + b64; await im.decode(); let src = im;
  if (LOW && im.width > 1024) { src = document.createElement('canvas'); src.width = src.height = 1024; const g = src.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 1024, 1024); }
  const t = new THREE.Texture(src); t.flipY = flip; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}
let kept = null; // the last model stays unpacked, so changing clothes is instant
function model(id) {
  if (kept && kept.id === id) return kept; const src = MODELS[id], buf = bytes(src.b), child = isChild(id), o = { id, J: src.j, buf, parts: [], tex: {}, users: 0 };
  for (const p of src.j.parts) {
    if (LOW && /_Mat/.test(p.mat)) continue; // phones use the light Labrador
    let g = unpack(buf, p); const times = p.tri > 15000 ? 0 : child ? 1 : LOW ? 1 : 2; for (let i = 0; i < times; i++) g = smoother(g);
    const q = new THREE.BufferGeometry(), set = (n, a, s) => q.setAttribute(n, new THREE.BufferAttribute(a, s)); set('position', g.P, 3); set('normal', g.N, 3); set('uv', g.U, 2); set('skinIndex', g.J, 4); set('skinWeight', g.W, 4); q.setIndex(new THREE.BufferAttribute(g.P.length / 3 > 65535 ? new Uint32Array(g.I) : new Uint16Array(g.I), 1));
    if (g.m.some(a => a.some(x => x))) { q.morphAttributes.position = g.m.map(a => new THREE.BufferAttribute(a, 3)); q.morphTargetsRelative = true; }
    const kind = child ? (/head/.test(p.mat) ? 'head' : 'body') : /Mouth/.test(p.mat) ? 'mouth' : /_Lo/.test(p.mat) && !LOW ? 'coat' : 'main'; o.parts.push({ kind, g: q, raw: g });
  }
  o.ready = Promise.all(Object.entries(src.t).map(async ([k, b]) => { o.tex[k] = await picture(b, k.endsWith('_c'), id !== 'labrador'); })); return kept = o;
}
const release = o => { if (o.users || o === kept) return; o.parts.forEach(p => p.g.dispose()); Object.values(o.tex).forEach(t => t.dispose()); };

let fabricT, blobT;
function fabric(color, rx = 7, ry = 7, rough = .92) {
  fabricT = fabricT || surface(128, (x, y) => .5 + .25 * Math.sin(x * 6.283 * 16) * Math.cos(y * 6.283 * 16) + .16 * fbm(x, y, 16, 2), h => { const v = 200 + h * 55; return [v, v, v]; }, 1.5);
  const m = new THREE.MeshPhysicalMaterial({ ...rep(fabricT, rx, ry), color, roughness: rough, sheen: .4, sheenRoughness: .6, side: THREE.DoubleSide }); m.sheenColor.set(color).lerp(new THREE.Color('#fff'), .4); return m;
}
function cloth(name, color, rx, ry, rough = .9, sheen = .3) { // photographed denim, knitwear, leather and velvet
  const m = new THREE.MeshPhysicalMaterial({ ...rep(PHOTO[name], rx, ry), roughness: rough, sheen, sheenRoughness: .5, side: THREE.DoubleSide }); for (const t of [m.map, m.normalMap]) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; if (Array.isArray(color)) m.color.setRGB(...color); else m.color.set(color); m.sheenColor.copy(m.color).lerp(new THREE.Color('#fff'), .3); m.normalScale.setScalar(name === 'knit' ? 2.6 : 1.4); return m;
}
function part(g, f) { const P = g.attributes.position, I = g.index.array, ix = []; for (let i = 0; i < I.length; i += 3) if (f((P.getX(I[i]) + P.getX(I[i + 1]) + P.getX(I[i + 2])) / 3, (P.getZ(I[i]) + P.getZ(I[i + 1]) + P.getZ(I[i + 2])) / 3)) ix.push(I[i], I[i + 1], I[i + 2]); g.setIndex(ix); return g; }
function band(pts, ns, wide, thick) { // a flat strap along a path; ns point away from the body
  const N = 12, P = [], U = [], I = [], t = v3(), side = v3(), n = v3(); let run = 0;
  pts.forEach((p, i) => { t.copy(pts[Math.min(i + 1, pts.length - 1)]).sub(pts[Math.max(i - 1, 0)]).normalize(); n.copy(ns[i]).addScaledVector(t, -ns[i].dot(t)).normalize(); side.crossVectors(t, n); if (i) run += p.distanceTo(pts[i - 1]); for (let k = 0; k <= N; k++) { const a = k / N * 6.2832, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** .35 * wide / 2, y = Math.sign(s) * Math.abs(s) ** .5 * thick / 2; P.push(p.x + side.x * x + n.x * y, p.y + side.y * x + n.y * y, p.z + side.z * x + n.z * y); U.push(k / N, run * 6); } if (i) for (let k = 0; k < N; k++) { const a = (i - 1) * (N + 1) + k, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function furMat(map, f, s) { // one thin layer of hair, s = 0..1 from skin to tip
  const m = new THREE.MeshStandardMaterial({ map, roughness: .85 });
  m.onBeforeCompile = q => {
    Object.assign(q.uniforms, { uS: { value: s }, uF: { value: new THREE.Vector4(...f) } });
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float aL; uniform float uS; uniform vec4 uF; varying float vL; varying vec3 vB;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vB = position; vL = aL; vec3 comb = vec3(sin(position.y*41.+position.z*27.), 0., cos(position.x*39.+position.y*23.)) * uF.w;
        transformed += (normal + (vec3(0.,-.6,-.8) * uF.z + comb) * uS) * uS * uF.x * aL;`);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', `#include <common>
        uniform float uS; uniform vec4 uF; varying float vL; varying vec3 vB;
        float h3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 q = vB * uF.y; q += sin(q.yzx * 1.37) * .55; vec3 id = floor(q), fr = fract(q) - .5; float hs = .35 + .65 * h3(id + 71.);
        if (vL < .08 || length(fr) * 1.45 > 1.3 * (1. - uS / hs)) discard;
        diffuseColor.rgb *= mix(.72, 1.18, uS) * mix(.88, 1.12, h3(id));`);
  };
  m.customProgramCacheKey = () => 'fur2'; return m;
}

function buildHero(st) {
  const id = MODELS[st.hero] ? st.hero : 'labrador', L = LOOK[id], child = isChild(id), D = model(id), J = D.J, root = new THREE.Group(), body = new THREE.Group(), own = []; D.users++; root.add(body); body.scale.setScalar(L.k);
  const keep = x => (own.push(x), x);
  if (!blobT) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.62)'); r.addColorStop(.5, 'rgba(0,0,0,.24)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); blobT = new THREE.CanvasTexture(c); }

  // ---- skeleton
  const bones = J.bones.map((n, i) => { const b = new THREE.Bone(); b.name = n; b.position.fromArray(J.pos, i * 3); b.quaternion.fromArray(J.quat, i * 4); return b; }); bones.forEach((b, i) => { if (J.par[i] >= 0) bones[J.par[i]].add(b); });
  const rig = new THREE.Group(); bones.forEach((b, i) => { if (J.par[i] < 0) rig.add(b); }); rig.updateMatrixWorld(true); const skel = new THREE.Skeleton(bones), rest = bones.map(b => b.quaternion.clone()), at = bones.map(b => b.getWorldPosition(v3())), turn = bones.map(b => b.getWorldQuaternion(new THREE.Quaternion())); body.add(rig);
  const bone = re => J.bones.findIndex(n => re.test(n)), hip = bones.find((b, i) => J.par[i] < 0), hip0 = hip.position.clone();
  const attach = (i, p) => { const g = new THREE.Group(), q = turn[i].clone().invert(); g.quaternion.copy(q); g.position.copy(p).sub(at[i]).applyQuaternion(q); bones[i].add(g); return g; }; // keeps the resting axes: x right, y up, z forward
  // ---- body
  const faces = [], meshes = [];
  const skinned = (g, m, cast) => { const s = new THREE.SkinnedMesh(g, m); s.bind(skel, new THREE.Matrix4()); s.frustumCulled = false; s.castShadow = cast; s.receiveShadow = true; s.visible = false; body.add(s); meshes.push(s); return s; };
  const headI = bone(/(Bip01_Head|_Head|^head)$/), hp = at[headI];
  D.ready.then(() => {
    if (root.userData.gone) return;
    for (const p of D.parts) {
      if (p.kind === 'coat') continue; // a lighter copy that only carries the fur
      const map = D.tex[p.kind + '_c'], normalMap = D.tex[p.kind + '_n'] || null, m = keep(new THREE.MeshPhysicalMaterial({ map, normalMap, roughness: p.kind === 'head' ? .58 : p.kind === 'mouth' ? .3 : .82 })); m.envMapIntensity = root.userData.env ?? 1;
      if (child) { m.sheen = p.kind === 'head' ? .25 : .3; m.sheenRoughness = .55; m.sheenColor.set(p.kind === 'head' ? '#ffb394' : '#dfe4ee'); m.normalScale.set(1.1, 1.1); if (p.kind === 'body') recolour(m, L, SHIRTS[st.shirt]); }
      const s = skinned(p.g, m, true); if (p.g.morphAttributes.position) faces.push(s);
      if (!child && p.kind === 'main' && L.fur) {
        const f = D.parts.find(x => x.kind === 'coat') || p; if (!f.g.attributes.aL) f.g.setAttribute('aL', new THREE.BufferAttribute(hairLength(f.raw, J.bones, at, hp), 1));
        const n = LOW ? 7 : 14; for (let i = 1; i <= n; i++) { const fm = keep(furMat(map, L.fur, i / n)); fm.envMapIntensity = m.envMapIntensity; skinned(f.g, fm, false); }
      }
    }
    meshes.forEach(s => s.visible = true); shade.visible = true;
  });
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(...(child ? [.8, .7] : [.75, 1.5])), keep(new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }))); shade.rotation.x = -Math.PI / 2; shade.position.y = .012; shade.visible = false; body.add(shade);

  // ---- measurements for clothes
  const all = D.parts[0].kind === 'main' || !child ? [D.parts.find(p => p.kind === 'main').raw] : D.parts.map(p => p.raw), each = f => { for (const g of all) for (let i = 0; i < g.P.length; i += 3) f(g.P[i], g.P[i + 1], g.P[i + 2], g.J[i / 3 * 4]); };
  const eyes = child ? [at[bone(/LEye$/)], at[bone(/REye$/)]] : [at[bone(/Eye_L$/)], at[bone(/Eye_R$/)]]; let top = 0;
  if (!child) { const e = EYES[id]; eyes[0] = v3(0, e[0], e[1]); eyes[1] = eyes[0].clone(); }
  if (!child) eyes.forEach((e, k) => { const s = k ? -1 : 1; let best = 0, b = null; const g = all[0]; for (let i = 0; i < g.P.length; i += 3) { if (!/head$|neck|Eye/i.test(J.bones[g.J[i / 3 * 4]])) continue; const dy = g.P[i + 1] - e.y, dz = g.P[i + 2] - e.z; if (dy * dy + dz * dz < .0004 && g.P[i] * s > best) { best = g.P[i] * s; b = i; } } if (b !== null) eyes[k] = v3(g.P[b], e.y, e.z); }); // out to the surface of the face
  const TRUNK = /Spine|Pelvis|belly|sternum|Clavicle|scapula|Thigh/i, ring = (z0, dz, cy) => { // body outline around the trunk at one place along the back
    const N = 48, r = new Float32Array(N), g = all[0]; for (let i = 0; i < g.P.length; i += 3) { if (Math.abs(g.P[i + 2] - z0) > dz || !TRUNK.test(J.bones[g.J[i / 3 * 4]])) continue; const X = g.P[i], Y = g.P[i + 1] - cy, k = Math.round(Math.atan2(X, Y) / 6.2832 * N + N) % N; r[k] = Math.max(r[k], Math.hypot(X, Y)); }
    for (let k = 0; k < N; k++) { const m = [r[(k + N - 2) % N], r[(k + 2) % N]].sort((a, b) => a - b); if (m[0] && r[k] > m[0] * 1.2) r[k] = m[0]; } for (let t = 0; t < N; t++) for (let k = 0; k < N; k++) if (!r[k]) r[k] = Math.max(r[(k + 1) % N], r[(k + N - 1) % N]) * .995; return a => { const f = ((a / 6.2832 * N) % N + N) % N, i = Math.floor(f); let s = 0; for (const [d, w] of [[-1, .2], [0, .3], [1, .3], [2, .2]]) s += r[(i + d + N) % N] * w; return s; };
  };
  let crown = v3(0, 0, 0), wide = 0, back = 0, front = 0; const eyeY = (eyes[0].y + eyes[1].y) / 2, eyeZ = (eyes[0].z + eyes[1].z) / 2;
  each((x, y, z, b) => { top = Math.max(top, y); if (b !== headI && !(child && y > eyeY)) return; if (Math.abs(x) < .03 && y > crown.y && z < eyeZ + .02) crown.set(0, y, z); if (child && y > eyeY + .035) { wide = Math.max(wide, Math.abs(x)); front = Math.max(front, z); back = Math.min(back, z); } });
  const M = (g, m, par, x = 0, y = 0, z = 0) => { keep(g); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; }, mat = m => keep(m);

  // ---- wardrobe
  const hatC = SHIRTS[(st.shirt + 1) % 7]; let cape = null;
  if (st.hat !== 'none' && MODELS[id]) {
    const c = .2, H = attach(headI, child ? v3(0, crown.y - .076, (front + back) / 2) : crown.clone().add(v3(0, -L.hat[0] * .28 + L.hat[1], L.hat[2])));
    if (child) H.scale.set((wide + .013) / c, .1 / (c * .8), ((front - back) / 2 + .014) / c); else { H.scale.setScalar(L.hat[0] / c); H.rotateX(L.hat[3]); }
    if (st.hat === 'safari') { const h = M(scan('hat'), mat(new THREE.MeshPhysicalMaterial({ ...rep(PHOTO.hat, 1, 1), roughness: .92, side: THREE.DoubleSide })), H, 0, child ? .012 : -.035, 0); h.scale.set(2.2, 2.1, 2.1); h.rotation.x = child ? -.13 : -.06; }
    if (st.hat === 'cap') { const m = mat(cloth('denim', hatC, 5, 3)); const s = M(new THREE.SphereGeometry(c, hseg(40), hseg(20), 0, 6.283, 0, 1.5), m, H); s.scale.set(1, .8, 1.02); const br = new THREE.CylinderGeometry(c * .86, c * .86, .012, hseg(40), 1, false, -1.15, 2.3), P = br.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) - P.getX(i) ** 2 * 1.6); br.computeVertexNormals(); const b = M(br, m, H, 0, .022, c * .62); b.rotation.x = .16; M(new THREE.SphereGeometry(.013, 12, 8), m, H, 0, c * .8, 0); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = []; for (let k = 0; k <= 8; k++) { const q = k / 8 * 1.45; p.push(v3(Math.sin(q) * Math.sin(a) * c * 1.004, Math.cos(q) * c * .806, Math.sin(q) * Math.cos(a) * c * 1.024)); } M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 20, .0014, 5), m, H); } }
    if (st.hat === 'beanie') { const m = mat(cloth('boucle', hatC, 4, 1.6)); const s = M(new THREE.SphereGeometry(c * 1.03, hseg(40), hseg(20), 0, 6.283, 0, 1.55), m, H); s.scale.y = .95; const r = M(new THREE.TorusGeometry(c * 1.02, .022, hseg(12), hseg(48)), mat(cloth('knit', '#f4f1ea', 12, 1)), H, 0, .012, 0); r.rotation.x = Math.PI / 2; r.scale.z = 1.9; const pg = new THREE.IcosahedronGeometry(.045, LOW ? 8 : 14), P = pg.attributes.position; for (let i = 0; i < P.count; i++) { const k = .82 + .3 * hash2(P.getX(i) * 91, P.getY(i) * 57 + P.getZ(i) * 33); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } M(pg, mat(new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 1 })), H, 0, c * 1.12, 0); }
    if (st.hat === 'crown') { const gold = mat(new THREE.MeshStandardMaterial({ color: '#d9a441', metalness: 1, roughness: .24, side: THREE.DoubleSide })), g = new THREE.CylinderGeometry(c * .84, c * .78, .1, 84, 8, true), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) { const a = Math.atan2(P.getX(i), P.getZ(i)); P.setY(i, P.getY(i) * (1 + 1.2 * Math.abs(Math.sin(a * 3.5)))); } g.computeVertexNormals(); const cy = child ? .125 : .1; M(g, gold, H, 0, cy, 0); for (const y of [-.048, -.03]) M(new THREE.TorusGeometry(c * .79, .006, 10, 72), gold, H, 0, cy + y, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 7; i++) { const a = i * 6.283 / 7; M(new THREE.SphereGeometry(.013, 18, 14), mat(new THREE.MeshPhysicalMaterial({ color: ['#a50e26', '#0b4fa0', '#0b7a41'][i % 3], roughness: .04, clearcoat: 1 })), H, Math.sin(a) * c * .82, cy - .005, Math.cos(a) * c * .82); } }
  }
  if (st.glasses !== 'none') {
    const sunG = st.glasses === 'sun', fr = mat(new THREE.MeshPhysicalMaterial({ ...rep(PHOTO.specs, 1, 1), color: sunG ? '#8a8a8a' : '#ffffff', metalness: .75, roughness: .32, side: THREE.DoubleSide })), wire = mat(new THREE.MeshStandardMaterial({ color: '#4a4c50', metalness: .85, roughness: .35 })), lens = mat(new THREE.MeshPhysicalMaterial(sunG ? { color: '#0b0f14', roughness: .03, clearcoat: 1, transparent: true, opacity: .93, side: THREE.DoubleSide } : { color: '#fff', roughness: .02, transparent: true, opacity: .13, side: THREE.DoubleSide }));
    const G = attach(headI, v3(0, eyeY, eyeZ)), w = Math.abs(eyes[0].x - eyes[1].x) / 2, R = child ? .0245 : w * .46, out = child ? .024 : w * .12, yaw = child ? .1 : .95, tube = (p, r) => M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 24, r, 8), wire, G);
    if (child) { const g = new THREE.Group(), k = (wide + .001) / .078; g.position.set(0, -.002, out + .004); g.scale.set(k, k, k); G.add(g); M(scan('specs'), fr, g); M(scan('lens'), lens, g).castShadow = false; }
    else for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(s * (w + Math.sin(yaw) * out), -.002, Math.cos(yaw) * out); g.rotation.y = s * yaw; G.add(g); for (const [n, mt] of [['specs', fr], ['lens', lens]]) { const o = M(part(scan(n), (x, z) => x * s > .0115 && z > -.012).translate(-s * .034, 0, .003), mt, g); o.scale.setScalar(R / .0225); if (mt === lens) o.castShadow = false; } const ex = s * (w + Math.sin(yaw) * out + Math.cos(yaw) * R), ez = Math.cos(yaw) * out - Math.sin(yaw) * R; tube([v3(ex, .004, ez), v3(ex * 1.05, .01, ez - w * .8), v3(ex * .95, .012, ez - w * 1.7)], R * .055); }
    if (!child) { const ix = w + Math.sin(yaw) * out - Math.cos(yaw) * R, iz = Math.cos(yaw) * out + Math.sin(yaw) * R; tube([v3(-ix, .004, iz), v3(0, child ? .008 : R * .9, iz + (child ? .003 : 0)), v3(ix, .004, iz)], R * .07); }
  }
  if (child) { bones[headI].scale.setScalar(1.13); }
  const chestI = bone(/Spine2$|^spine03$/), chest = at[chestI]; let bz = 0, fz = 0, by = 0, half = 0, rump = 0; const mid = child ? chest.y : 0;
  each((x, y, z) => { if (child) { if (Math.abs(y - mid) < .05 && Math.abs(x) < .06) { bz = Math.min(bz, z); fz = Math.max(fz, z); } if (Math.abs(y - mid + .06) < .04 && z < .1) half = Math.max(half, Math.abs(x) < .2 ? Math.abs(x) : 0); } else { rump = Math.min(rump, z); if (Math.abs(z - chest.z + .1) < .06) { by = Math.max(by, y); half = Math.max(half, Math.abs(x)); } } });
  if (st.back === 'backpack') {
    const m = mat(new THREE.MeshPhysicalMaterial({ map: PHOTO.bag.map.clone(), roughness: .62, sheen: .2, side: THREE.DoubleSide })), m2 = mat(cloth('denim', '#23252a', 2, 6)), G = child ? attach(chestI, v3(0, mid, 0)) : attach(chestI, v3(0, by, chest.z - .1)), k = child ? .33 : half * 1.9; // a scanned school backpack, 1 unit high
    const pack = new THREE.Group(), bag = M(scan('bag'), m, pack); bag.rotation.x = .25; G.add(pack); pack.scale.setScalar(k); if (child) pack.position.set(0, -.02, bz - .3 * k); else { pack.rotation.x = Math.PI / 2; pack.position.y = .3 * k; }
    if (child) { // webbing laid over the shirt, moving with it
      const tri = [], V = i => i[0].P.subarray(i[1] * 3, i[1] * 3 + 3), ray = new THREE.Ray(), h = v3(), A = v3(), B = v3(), C = v3(); for (const g of all) for (let i = 0; i < g.I.length; i += 3) { const v = [g.I[i], g.I[i + 1], g.I[i + 2]]; if (v.every(q => /Spine|Pelvis|Clavicle|Neck/i.test(J.bones[g.J[q * 4]]) && g.P[q * 3 + 1] > mid - .2)) tri.push([g, v]); }
      const hit = (o, d) => { let far = 0, best = null; ray.set(o, d.normalize()); for (const [g, v] of tri) { [A, B, C].forEach((q, i) => q.fromArray(V([g, v[i]]))); if (!ray.intersectTriangle(A, B, C, false, h)) continue; const l = h.distanceTo(o); if (l > far) { far = l; best = { p: h.clone(), n: v3().fromArray(g.N, v[0] * 3), j: [...g.J.subarray(v[0] * 4, v[0] * 4 + 4)], w: [...g.W.subarray(v[0] * 4, v[0] * 4 + 4)] }; } } return best; };
      for (const s of [1, -1]) {
        const end = (x, y) => ({ p: v3(s * x, y, bz - .02), n: v3(0, 0, -1), j: [chestI, 0, 0, 0], w: [1, 0, 0, 0] }), q = [end(.045, mid + .075), end(.047, mid + .1)];
        for (let d = -48; d <= 100; d += 4) { const e = d * Math.PI / 180, c = hit(v3(s * mix(.05, .078, clamp((d + 48) / 70)), mid + .02, 0), v3(0, Math.cos(e), Math.sin(e))); if (c) q.push(c); }
        for (let d = 48; d <= 146; d += 5) { const e = d * Math.PI / 180, c = hit(v3(0, mid - mix(.03, .115, clamp((d - 48) / 80)), 0), v3(s * Math.sin(e), 0, Math.cos(e))); if (c) q.push(c); }
        q.push(end(.085, mid - .125)); for (let r = 0; r < 4; r++) for (const key of ['p', 'n']) { const c = q.map(e => e[key].clone()); for (let i = 1; i < q.length - 1; i++) q[i][key].copy(c[i]).multiplyScalar(2).add(c[i - 1]).add(c[i + 1]).multiplyScalar(.25); }
        q.forEach(e => e.p.addScaledVector(e.n.normalize(), .0075)); const g = keep(band(q.map(e => e.p), q.map(e => e.n), .034, .008)), n = g.attributes.position.count, per = n / q.length, SJ = new Uint8Array(n * 4), SW = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const e = q[Math.floor(i / per)]; SJ.set(e.j, i * 4); SW.set(e.w, i * 4); }
        g.setAttribute('skinIndex', new THREE.BufferAttribute(SJ, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4)); skinned(g, m2, true);
      }
    } else { const cy = by - half, f = ring(chest.z - .1, .04, cy), pts = [], ns = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * 6.2832, r = f(a) * 1.05 + .006 + L.fur[0] * .6; pts.push(v3(Math.sin(a) * r, Math.cos(a) * r - half, 0)); ns.push(v3(Math.sin(a), Math.cos(a), 0)); } M(band(pts, ns, half * .22, half * .035), m2, G); }
  }
  if (st.back === 'cape') {
    const g = keep(new THREE.PlaneGeometry(1, 1, hseg(22), hseg(22))), m = mat(cloth('velvet', [.42, .34, .36], 2, 2, .95, .25)); cape = new THREE.Mesh(g, m); cape.castShadow = cape.receiveShadow = true; cape.frustumCulled = false; cape.userData.p = g.attributes.position.array.slice();
    const z0 = chest.z + (id === 'labrador' ? .02 : .06), z1 = rump + (z0 - rump) * .3, cy = by - half, G = child ? attach(chestI, v3(0, at[bone(/Neck$/)].y - .015, 0)) : attach(chestI, v3(0, cy, z0)); G.add(cape); if (!child) { const n = 14, rs = Array.from({ length: n }, (_, i) => ring(mix(z0, z1, i / (n - 1)), (z0 - z1) / n, cy)); cape.userData.wrap = { len: z0 - z1, at: (k, a) => { const f = clamp(k) * (n - 1), i = Math.min(n - 2, Math.floor(f)); return mix(rs[i](a), rs[i + 1](a), f - i); } }; const q = cape.userData.p, B = cape.userData.base = new Float32Array(q.length); for (let i = 0; i < q.length; i += 3) { const a = q[i] * 2 * 1.45, k = .5 - q[i + 1], r = cape.userData.wrap.at(k, a) + .012 + L.fur[0] * .8; B.set([Math.sin(a) * r, Math.cos(a) * r, -k * cape.userData.wrap.len], i); } } if (child) { const c = M(new THREE.TorusGeometry(.066, .012, 10, 40), m, G, 0, .004, .004); c.rotation.x = Math.PI / 2 - .25; }
  }

  // ---- movement
  const clips = {}; for (const n in J.clips) { const c = J.clips[n]; clips[n] = { ...c, tr: c.tr.map(([b, o]) => [b, new Int16Array(D.buf, o, c.n * 4)]), hip: new Int16Array(D.buf, c.hip, c.n * 3).slice(), w: n === 'idle' ? 1 : 0, ph: 0 }; }
  for (const n in clips) { // a recorded run also travels forward; the world does the travelling here, so only the sway of each step is kept
    const c = clips[n], h = c.hip, m = c.n - 1; for (const k of [0, 2]) { const per = (h[m * 3 + k] - h[k]) / m; if (Math.abs(per * c.n) > 1600) for (let i = 0; i < c.n; i++) h[i * 3 + k] -= per * (i - m / 2); }
  }
  const reach = c => { // the phase where the legs are furthest apart: used while jumping
    let best = 0, ph = 0; const f = [bone(/(L_Foot|footL)$/), bone(/(R_Foot|footR)$/), bone(/(L_Hand|handL)$/)], a = v3(), b = v3(); for (let i = 0; i < c.n; i++) { for (const [k, q] of c.tr) bones[k].quaternion.set(q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]).normalize(); rig.updateMatrixWorld(true); bones[f[0]].getWorldPosition(a); bones[child ? f[1] : f[2]].getWorldPosition(b); const d = Math.abs(a.z - b.z); if (d > best) { best = d; ph = i / c.n; } } bones.forEach((x, i) => x.quaternion.copy(rest[i])); return ph; };
  body.remove(rig); rig.updateMatrixWorld(true); clips.run.air = reach(clips.run); body.add(rig);
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), acc = rest.map(q => q.clone()), sum = new Float32Array(bones.length), yawQ = new THREE.Quaternion(), hipV = v3(), S2 = { blink: 2, smile: .3 };
  const spin = (i, rx, ry) => { if (i < 0) return; const b = bones[i], p = turn[J.par[i]]; yawQ.setFromEuler(new THREE.Euler(rx, ry, 0)); q0.copy(p).invert().multiply(yawQ).multiply(p); b.quaternion.premultiply(q0); };
  function pose() {
    let W = 0; hipV.set(0, 0, 0); sum.fill(0); acc.forEach((q, i) => q.copy(rest[i]));
    for (const n in clips) { const c = clips[n]; if (c.w < .003) continue; W += c.w; const f = c.ph * c.n, a = Math.floor(f) % c.n, b = (a + 1) % c.n, k = f - Math.floor(f), h = c.hip; hipV.x += c.w * mix(h[a * 3], h[b * 3], k); hipV.y += c.w * mix(h[a * 3 + 1], h[b * 3 + 1], k); hipV.z += c.w * mix(h[a * 3 + 2], h[b * 3 + 2], k); const r = c.w / W; const seen = new Uint8Array(bones.length);
      for (const [i, q] of c.tr) { q0.set(q[a * 4], q[a * 4 + 1], q[a * 4 + 2], q[a * 4 + 3]); q1.set(q[b * 4], q[b * 4 + 1], q[b * 4 + 2], q[b * 4 + 3]); acc[i].slerp(q0.normalize().slerp(q1.normalize(), k), r); seen[i] = 1; } for (let i = 0; i < seen.length; i++) if (!seen[i] && W > c.w) acc[i].slerp(rest[i], r); }
    bones.forEach((b, i) => b.quaternion.copy(acc[i])); hip.position.copy(hipV.multiplyScalar(2 / 32767 / W));
  }
  Object.assign(root.userData, { nameY: (top + (child ? .09 : .12)) * L.k, turn: child ? 0 : -.95 });
  // mode: idle | run | win ; v: speed factor ; air: 0..1 jump height phase
  root.userData.animate = (t, dt, mode, v, air, lean, calm) => {
    const run = mode === 'run', ease = 1 - Math.exp(-dt * 9), beat = child && mode === 'idle' && t % 8 > 1 && t % 8 < 1 + clips.wave.n / clips.wave.fps, now = run ? (clips.trot && v < .62 ? 'trot' : 'run') : mode === 'win' && clips.win ? 'win' : beat ? 'wave' : 'idle'; shade.material.opacity = air > 0 ? clamp(1 - air * .8, .15) : 1; shade.position.y = .012 - (root.position.y || 0) / L.k;
    for (const n in clips) { const c = clips[n]; c.w += ((n === now ? 1 : 0) - c.w) * ease; if (n === 'run' && air > 0) { let d = (c.air - c.ph + 1.5) % 1 - .5; if (d < -.2) d += 1; c.ph = (c.ph + clamp(d, 0, dt * 2.4) + 1) % 1; } else if (n === 'run' || n === 'trot') c.ph = (c.ph + dt * (child ? .95 + v * .85 : n === 'trot' ? 1 + v * .9 : .75 + v * .6)) % 1; else if (n === 'wave') c.ph = beat ? (t % 8 - 1) / (c.n / c.fps) % 1 : c.ph; else c.ph = (c.ph + dt * c.fps / c.n) % 1; }
    pose(); const nk = bone(/Bip01_Neck$|_Neck1$|^neck02$/);
    if (!run) { spin(headI, Math.sin(t * .8) * .035, Math.sin(t * .47) * .16); spin(nk, 0, Math.sin(t * .47 - .3) * .1); }
    body.rotation.z += (-lean * (child ? .8 : .5) - body.rotation.z) * ease;
    S2.blink -= dt; if (S2.blink < -.16) S2.blink = 1.8 + Math.random() * 3.2; const b = S2.blink < 0 ? Math.sin(-S2.blink / .16 * Math.PI) : 0; S2.smile += ((mode === 'win' || beat ? .85 : run ? .45 : .6) - S2.smile) * ease; for (const f of faces) { f.morphTargetInfluences[0] = b; f.morphTargetInfluences[1] = S2.smile; }
    if (cape) { const P = cape.geometry.attributes.position, q = cape.userData.p, len = child ? .62 : (by && Math.abs(rump - chest.z) * .85), wd = child ? half * 1.15 : half * 1.25; for (let i = 0; i < P.count; i++) { const x = q[i * 3] * 2, k = .5 - q[i * 3 + 1], fl = run ? (calm ? .28 : .46) : .1, wv = Math.sin(k * 6 - t * (run ? 12 : 1.8) + x * 2.4) * k * (run ? .035 : .008) + Math.cos(x * 9 + k * 2) * .01 * k; if (child) P.setXYZ(i, x * mix(.09, wd + .05, Math.pow(k, .6)), -k * len * (run ? .84 : 1) - x * x * .012, mix(-.05, bz - .025, sstep(0, .22, k)) - k * fl * .75 + wv + x * x * .02); else { const B = cape.userData.base, o = i * 3, s = 1 + Math.abs(wv) * (1.2 + 3 * k * Math.abs(x)) + (run ? k * k * .12 : 0); P.setXYZ(i, B[o] * s, B[o + 1] * s, B[o + 2]); } } P.needsUpdate = true; cape.geometry.computeVertexNormals(); }
  };
  root.userData.setEnv = v => { root.userData.env = v; root.traverse(o => { if (o.isMesh && 'envMapIntensity' in o.material) o.material.envMapIntensity = v; }); };
  root.userData.setName = () => {}; root.userData.ready = D.ready;
  root.userData.dispose = () => { root.userData.gone = 1; own.forEach(x => { if (x.map && x.map !== blobT && !Object.values(D.tex).includes(x.map)) { x.map.dispose(); if (x.normalMap) x.normalMap.dispose(); } x.dispose(); }); skel.dispose(); shade.geometry.dispose(); D.users--; release(D); };
  return root;
}
function recolour(m, L, col) { // the shirt keeps its photographed folds and gets the chosen colour
  const c = { value: new THREE.Color(col) };
  m.onBeforeCompile = s => { s.uniforms.uShirt = c; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uShirt;').replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 c = diffuseColor.rgb; float hi = max(max(c.r, max(c.g, c.b)), .004); diffuseColor.rgb = mix(c, uShirt * clamp(hi / ${L.ref}, 0., 1.5), ${L.mask}); }`); };
  m.customProgramCacheKey = () => 'shirt' + L.ref;
}
function hairLength(g, names, at, head) { // no hair on eyes, mouth, nose tip and hooves
  const n = g.P.length / 3, a = new Float32Array(n); let tip = -9; for (let i = 0; i < n; i++) if (/head$/i.test(names[g.J[i * 4]])) tip = Math.max(tip, g.P[i * 3 + 2]);
  for (let i = 0; i < n; i++) { const b = names[g.J[i * 4]], x = g.P[i * 3], y = g.P[i * 3 + 1], z = g.P[i * 3 + 2]; let l = /Xtra|jaw|tongue|lip|Finger01|Toe01/i.test(b) ? 0 : 1; if (/head$/i.test(b)) l *= sstep(tip - .012, tip - .1, z) * .55 + (z < head.z + .02 ? .3 : 0); if (/ear/i.test(b)) l *= .4; l *= sstep(.02, .12, y); a[i] = clamp(l); }
  return a;
}
