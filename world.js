// The outdoor world: sky, light, path, grass, trees, gate, stars, logs.
// Scenery never moves on the CPU: each instance has a distance (aZ) that the
// vertex shader wraps around as uScroll grows.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
let _seed = 7;
const rnd = () => { _seed = (_seed * 16807) % 2147483647; return _seed / 2147483647; };
const rr = (a, b) => a + rnd() * (b - a);
const LOW = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency || 8) < 4;
const TIME = { value: 0 }, SCROLL = { value: 0 };

function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function tileNoise(x, y, per) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), m = n => ((n % per) + per) % per;
  return mix(mix(hash2(m(xi), m(yi)), hash2(m(xi + 1), m(yi)), u), mix(hash2(m(xi), m(yi + 1)), hash2(m(xi + 1), m(yi + 1)), u), v);
}
function fbm(x, y, per, oct = 4) { // x, y in 0..1, tileable
  let s = 0, a = .5, t = 0;
  for (let i = 0; i < oct; i++) { s += a * tileNoise(x * per, y * per, per); t += a; a *= .5; per *= 2; }
  return s / t;
}
// Builds a matching colour + normal texture from one height function.
function surface(size, height, colour, strength) {
  const H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = height(x / size, y / size);
  const mk = fill => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), im = g.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const p = fill(x, y), i = (y * size + x) * 4;
      im.data[i] = p[0]; im.data[i + 1] = p[1]; im.data[i + 2] = p[2]; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    return t;
  };
  const at = (x, y) => H[((y + size) % size) * size + (x + size) % size];
  const map = mk((x, y) => colour(at(x, y), x / size, y / size));
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = mk((x, y) => {
    const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1);
    return [(dx / l * .5 + .5) * 255, (dy / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255];
  });
  return { map, normalMap };
}
function rep(s, x, y) { const o = { map: s.map.clone(), normalMap: s.normalMap.clone() }; o.map.repeat.set(x, y); o.normalMap.repeat.set(x, y); return o; }

function merge(list) { // [{g, color}] -> one non-indexed geometry with colours
  const P = [], N = [], U = [], C = [], c = new THREE.Color();
  for (const { g, color } of list) {
    const q = g.index ? g.toNonIndexed() : g; c.set(color || '#fff');
    P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array);
    for (let i = 0; i < q.attributes.position.count; i++) C.push(c.r, c.g, c.b);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return o;
}
// Mesh detail: phones get a lighter version of every model.
const DET = LOW ? 2 : 3, seg = n => Math.round(n * DET);
function rbox(w, h, d, r = .02, s = LOW ? 3 : 6) { // box with rounded edges
  const n = 2 * s + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, dim = [w, h, d], row = (n + 1) ** 2, q = new THREE.Vector3(), c = new THREE.Vector3();
  r = Math.min(r, w / 2.05, h / 2.05, d / 2.05);
  const along = (t, len) => { const k = Math.round(t * n); return k <= s ? r * k / s : len - r * (n - k) / s; };
  for (let i = 0; i < P.count; i++) {
    const a = [P.getX(i), P.getY(i), P.getZ(i)].map((v, j) => along(v + .5, dim[j]) - dim[j] / 2), f = Math.floor(i / row), ul = f < 2 ? d : w, vl = f === 2 || f === 3 ? d : h;
    q.fromArray(a); c.set(...a.map((v, j) => clamp(v, r - dim[j] / 2, dim[j] / 2 - r))); q.sub(c).normalize();
    P.setXYZ(i, c.x + q.x * r, c.y + q.y * r, c.z + q.z * r); N.setXYZ(i, q.x, q.y, q.z); U.setXY(i, along(U.getX(i), ul) / ul, along(U.getY(i), vl) / vl);
  }
  return g;
}
function smoothNormals(g) { // shared normals wherever vertices meet
  g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, m = new Map(), key = i => [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 1e4)).join();
  for (let i = 0; i < P.count; i++) { const k = key(i), v = m.get(k) || m.set(k, new THREE.Vector3()).get(k); v.x += N.getX(i); v.y += N.getY(i); v.z += N.getZ(i); }
  for (const v of m.values()) v.normalize();
  for (let i = 0; i < P.count; i++) { const v = m.get(key(i)); N.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
const put = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));

// Real places: sky, view and ground come from a photo taken there (places.js). only: the scenery that fits; size: metres of ground in the photo; path: true keeps the dirt path.
const THEMES = {
  park:   { top: '#1f66b8', hor: '#cfe4f2', sun: '#fff1d6', dir: [.8, .66, -.12], I: 4.1, env: .62, fog: '#c6d6de', gA: '#27401a', gB: '#8c9c4a', ground: '#66753f', leaf: '#7f9a4c', path: '#c2b199', soil: '#5b4732', litter: ['#8a6a35', '#a98a45', '#6f7a38', '#6b4a28'], hill: '#5d8064', cloud: .5, sky: ['skyautumn', 1], lt: ['#58852c', .4, 1.1], gt: ['#56842a', .68, .68] },
  autumn: { top: '#3c74ad', hor: '#ecdcc4', sun: '#ffdfae', dir: [.85, .52, -.12], I: 4, env: .6, fog: '#dccfb8', gA: '#5a5a20', gB: '#c2a551', ground: '#94854a', leaf: '#e08a2e', path: '#b39c80', soil: '#54402c', litter: ['#c2701f', '#d9a02e', '#a8431c', '#8a5a26'], hill: '#92795a', cloud: .55, sky: ['skypark', 1.75], lt: ['#d97a20', .85, 1.35], gt: ['#a88a3a', .65, .8] },
  winter: { top: '#4d86bd', hor: '#e6eef5', sun: '#fff4e4', dir: [.5, .6, .55], I: 2.7, env: .8, fog: '#dbe6ee', gA: '#93a3a6', gB: '#f6fafc', ground: '#eef3f7', leaf: '#e3ecee', path: '#cfd0d0', soil: '#a9acad', hill: '#b9c9d6', cloud: .62, snow: true, sky: ['skywinter', 2.05], lt: ['#e9f0f5', .88, 2.0], gt: ['#eef4f9', .88, 2.0] },
  sunset: { top: '#2f4a86', hor: '#ffb27a', sun: '#ffb070', dir: [.9, .36, -.2], I: 4.4, env: .6, fog: '#e8ab86', gA: '#3f4f1c', gB: '#b99a45', ground: '#86803f', leaf: '#92a042', path: '#a99784', soil: '#54402f', litter: ['#8a6a35', '#a98a45', '#6f7a38', '#6b4a28'], hill: '#7c6474', cloud: .6, sky: ['skysunset', 1.08], lt: ['#7f8c34', .35, .95], gt: ['#768436', .65, .72] },
  rome: { place: true, dir: [-0.881,0.469,0.055], top: '#2f66b8', hor: '#c9dcee', sun: '#ffedcf', I: 4.2, env: .62, ground: '#ffffff', path: '#c2b199', soil: '#6b5a44', only: ['stone', 'peb', 'boul'], size: 4.5, hill: '#5d8064', cloud: .6, lt: ['#58852c', .4, 1.1], gt: ['#56842a', .68, .68] },
  venice: { place: true, dir: [0.171,0.559,-0.811], top: '#8fb0dc', hor: '#dfe4ec', sun: '#ffe9d6', I: 2.2, env: .95, ground: '#ffffff', path: '#c2b199', soil: '#4a4a4c', only: ['lamp'], size: 4, hill: '#5d8064', cloud: .6, lt: ['#58852c', .4, 1.1], gt: ['#56842a', .68, .68] },
  beijing: { place: true, dir: [-0.691,0.616,-0.38], top: '#55749c', hor: '#c6cfd6', sun: '#fff2dc', I: 3.6, env: .62, ground: '#ffffff', path: '#c2b199', soil: '#6a5a46', only: ['lamp'], size: 6, hill: '#5d8064', cloud: .6, lt: ['#58852c', .4, 1.1], gt: ['#56842a', .68, .68] },
  capetown: { place: true, dir: [-0.347,0.407,-0.845], top: '#4a6fb4', hor: '#d9dfe6', sun: '#ffe6bd', I: 4, env: .7, ground: '#ffffff', path: '#b9ada0', soil: '#5a5044', dirt: true, only: ['bush', 'boul', 'stone', 'peb'], size: 3, bright: 1.7, hill: '#5d8064', cloud: .6, lt: ['#58852c', .4, 1.1], gt: ['#56842a', .68, .68] },
  alps: { place: true, dir: [-0.491,0.682,-0.542], top: '#3a74b4', hor: '#cfe0ee', sun: '#fff3dd', I: 4, env: .62, ground: '#ffffff', path: '#c2b199', soil: '#5b4732', dirt: true, only: ['grass', 'flowers', 'weeds', 'fence', 'bench', 'stone', 'peb'], size: 6, hill: '#5d8064', cloud: .6, lt: ['#58852c', .4, 1.1], gt: ['#56842a', .68, .68] },
  sicily: { place: true, dir: [0.778,0.454,0.434], top: '#2a5fa8', hor: '#bcd6ea', sun: '#ffefd2', I: 3.9, env: .7, ground: '#ffffff', path: '#c2b199', soil: '#9a8a74', only: ['peb'], size: 6, hill: '#5d8064', cloud: .6, lt: ['#58852c', .4, 1.1], gt: ['#56842a', .68, .68] },
};

function patchWrap(mat, L, wind = 0) {
  const uL = { value: L };
  mat.onBeforeCompile = s => {
    s.uniforms.uT = TIME; s.uniforms.uScroll = SCROLL; s.uniforms.uL = uL;
    const W = c => THREE.ShaderChunk[c].replace(/instanceMatrix \* (\w+)/g, 'wrapZ( instanceMatrix * $1 )');
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aZ; uniform float uT, uScroll, uL;
        vec4 wrapZ(vec4 p){ float z = mod(aZ + uScroll, uL) - (uL - 14.); p.z += z; p.y -= smoothstep(uL - 45., uL - 14., -z) * 9.;
          float w = ${wind.toFixed(3)} * max(p.y, 0.); p.x += sin(uT * 1.7 + p.x * .5 + aZ) * w; p.z += cos(uT * 1.3 + aZ * 1.7) * w * .6; return p; }`)
      .replace('#include <project_vertex>', W('project_vertex'))
      .replace('#include <worldpos_vertex>', W('worldpos_vertex'));
  };
  mat.customProgramCacheKey = () => 'wrap' + wind;
  return mat;
}

// Sunlight passing through thin leaves; directLight.color already carries the shadow.
const THROUGH = (glow, back) => THREE.ShaderChunk.lights_fragment_begin.replace(/(getDirectionalLightInfo\([\s\S]*?RE_Direct\([^;]*;)/, `$1
  reflectedLight.directDiffuse += directLight.color * diffuseColor.rgb * vec3(1.1, 1.05, .45) * (${back} * saturate(dot(-geometryNormal, directLight.direction)) + ${glow} * pow(saturate(dot(-geometryViewDir, directLight.direction)), 3.));`);
function foliage(mat, glow, back) { // no normal flip on back faces, so a crown shades as one soft volume
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = s => { base(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);').replace('#include <lights_fragment_begin>', THROUGH(glow, back)); };
  mat.customProgramCacheKey = () => key + 'leaf'; return mat;
}
const SOIL = { value: new THREE.Color() }, SNOW = { value: 0 }, SNOWC = { value: null }, SNOWN = { value: null }; // photographed snow, only shown in winter
function earth(mat, key, code, cover) { // breaks up tiling with large-scale stains that scroll with the world
  mat.onBeforeCompile = s => {
    s.uniforms.uScroll = SCROLL; s.uniforms.uSoil = SOIL; s.uniforms.uSnow = SNOW; s.uniforms.uSnowC = SNOWC; s.uniforms.uSnowN = SNOWN;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG; uniform float uScroll;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 gw = modelMatrix * vec4(transformed, 1.); vG = vec2(gw.x, gw.z - uScroll);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vG; uniform vec3 uSoil; uniform float uSnow; uniform sampler2D uSnowC, uSnowN; float snowy = 0.;
      float gh(vec2 p){ p = mod(p, 289.); return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }
      float gf(vec2 p){ return gn(p) * .55 + gn(p * 2.3 + 7.) * .3 + gn(p * 5.1 + 3.) * .15; }`).replace('#include <map_fragment>', '#include <map_fragment>\n' + code + `
      if (uSnow > .5) { snowy = clamp(${cover}, 0., 1.); vec3 sc = mix(texture2D(uSnowC, vG * .3).rgb, texture2D(uSnowC, vG.yx * .13 + .4).rgb, .45); diffuseColor.rgb = mix(diffuseColor.rgb, sc * vec3(1.62, 1.7, 1.82), snowy); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (uSnow > .5) { vec3 sn = texture2D(uSnowN, vG * .3).xyz * 2. - 1.; normal = normalize(mix(normal, normalize((viewMatrix * vec4(sn.x * 1.3, sn.z, -sn.y * 1.3, 0.)).xyz), snowy)); }`);
  };
  mat.customProgramCacheKey = () => key; return mat;
}

// Photographs and scanned plants (Poly Haven, CC0), decoded before the world is built.
const PHOTO = {};
const loadPhotos = () => Promise.all(Object.entries(PHOTOS).map(async ([k, b]) => { const im = new Image(); im.src = 'data:image/webp;base64,' + b; await im.decode(); let src = im; if (LOW && im.width > 512 && !/^sky/.test(k)) { src = document.createElement('canvas'); src.width = im.width / 2; src.height = im.height / 2; src.getContext('2d').drawImage(im, 0, 0, src.width, src.height); } const t = new THREE.Texture(src), [n, c] = k.split('_'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (c === 'c') t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; (PHOTO[n] = PHOTO[n] || {})[{ c: 'map', n: 'normalMap', a: 'alphaMap' }[c]] = t; }));
const rawBytes = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
function scan(name) { // unpacks one scanned model
  const o = ENV.geo[name], g = new THREE.BufferGeometry();
  for (const [k, z] of [['position', 3], ['uv', 2]]) { if (!o[k]) { g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(o.n * z), z)); continue; } const q = new Uint16Array(rawBytes(o[k].b)), a = new Float32Array(q.length); for (let i = 0; i < a.length; i++) a[i] = o[k].lo[i % z] + q[i] / 65535 * (o[k].hi[i % z] - o[k].lo[i % z]); if (k === 'uv') for (let i = 1; i < a.length; i += 2) a[i] = 1 - a[i]; g.setAttribute(k, new THREE.BufferAttribute(a, z)); } // the scans count picture rows from the top
  const q = new Int8Array(rawBytes(o.normal)), a = new Float32Array(q.length); for (let i = 0; i < a.length; i++) a[i] = q[i] / 127; g.setAttribute('normal', new THREE.BufferAttribute(a, 3));
  g.setIndex(new THREE.BufferAttribute(new (o.n < 65536 ? Uint16Array : Uint32Array)(rawBytes(o.index)), 1)); return g;
}
// Seasons recolour the photographs: amount 0 keeps the photo, 1 repaints its light and dark in the season's colour.
const LEAF = { value: new THREE.Vector4() }, LAWN = { value: new THREE.Vector4() }, GAIN = { value: new THREE.Vector2(1, 1) };
function season(mat, lawn) {
  const base = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (s, r) => { base(s, r); s.uniforms.uTint = lawn ? LAWN : LEAF; s.uniforms.uGain = GAIN;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uTint; uniform vec2 uGain;').replace('#include <map_fragment>', `#include <map_fragment>\n{ float l = dot(diffuseColor.rgb, vec3(.25, .6, .15)); diffuseColor.rgb = mix(diffuseColor.rgb, uTint.rgb * l * 1.9, uTint.a) * uGain.${lawn ? 'y' : 'x'}; }`); };
  mat.customProgramCacheKey = () => key + 'season' + !!lawn; return mat;
}
function woody(g) { // runs the grain along the longest side of a box
  g.computeBoundingBox(); const b = g.boundingBox.getSize(new THREE.Vector3()).toArray(), L = b.indexOf(Math.max(...b)), [A, B] = [0, 1, 2].filter(k => k !== L), P = g.attributes.position.array, U = g.attributes.uv, off = rnd();
  for (let i = 0; i < U.count; i++) U.setXY(i, off + (P[i * 3 + A] + P[i * 3 + B] * 1.02) / .26, off * 3 + P[i * 3 + L] / 2.1); return g;
}

function World(renderer, scene) {
  const W = this;
  W.scene = scene;
  // ---- textures
  const speck = (x, y, n) => hash2(Math.floor(x * n), Math.floor(y * n));
  const T = {}, drawn = () => ({
    path: surface(512, (x, y) => fbm(x, y, 6, 6) * .55 + (speck(x, y, 256) > .82 ? .3 * speck(x + 3, y, 256) : 0) + speck(x, y, 512) * .1,
      h => { const v = 150 + h * 115; return [v, v * .97, v * .93]; }, 2.6),
    ground: surface(256, (x, y) => fbm(x, y, 8, 5), h => { const v = 95 + h * 150; return [v, v, v * .9]; }, 3),
    bark: surface(256, (x, y) => Math.pow(Math.abs(fbm(x, y * .25, 16, 4) - .5) * 2, .6), h => [70 + h * 80, 55 + h * 66, 42 + h * 52], 5),
    wood: surface(256, (x, y) => .5 + .5 * Math.sin((x * 9 + fbm(x, y * .5, 4, 4) * 2.6) * 6.283) * .6 + fbm(x, y * .1, 32, 2) * .3, h => [118 + h * 62, 80 + h * 48, 46 + h * 34], 1.4),
    rock: surface(256, (x, y) => fbm(x, y, 5, 6), h => { const v = 90 + h * 100; return [v, v * .97, v * .92]; }, 5),
  });
  if (!PHOTO.wood) Object.assign(T, drawn()); for (const k in PHOTO) T[k] = PHOTO[k];
  W.T = T; for (const s of [T.bark, T.wood]) for (const t of [s.map, s.normalMap]) { t.wrapT = THREE.MirroredRepeatWrapping; if (s === T.wood) t.wrapS = THREE.MirroredRepeatWrapping; } // hides the seam where the grain repeats

  // ---- sky
  const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, gnd: { value: new THREE.Color() }, dir: { value: new THREE.Vector3() }, cover: { value: .5 }, uT: TIME };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: `varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec3 d; uniform vec3 top,hor,sun,gnd,dir; uniform float cover,uT;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float f(vec2 p){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; } return s; }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
        vec3 c=mix(hor,top,1.-exp(-y*3.6)); float s=max(dot(v,normalize(dir)),0.);
        c+=sun*(pow(s,900.)*22.+pow(s,14.)*.32);
        if(v.y>.015){ vec2 p=v.xz/(v.y+.14)*1.15+uT*.006; float k=f(p); float m=smoothstep(cover,cover+.24,k);
          float lit=clamp((k-f(p+normalize(dir).xz*.18))*3.2+.62,0.,1.);
          vec3 cl=mix(mix(top,hor,.62)*.78,vec3(1.02)*mix(vec3(1.),sun,.45),lit); c=mix(c,cl,m*smoothstep(.015,.16,v.y)*.94); }
        c=mix(c,gnd,smoothstep(0.,-.06,v.y));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const photoU = { map: { value: null }, gain: { value: 1 } }, photoSky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: photoU, // the drawn sky above still lights the scene
    vertexShader: `varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec3 d; uniform sampler2D map; uniform float gain; void main(){ vec3 v = normalize(d); vec2 p = vec2(atan(v.x, -v.z) / 2.618 + .5, clamp(asin(v.y) / 1.0472, .003, .997)); gl_FragColor = vec4(min(texture2D(map, p).rgb * gain, 1.), 1.);
      #include <colorspace_fragment>
    }` });
  for (const k in T) if (/^sky/.test(k)) { const t = T[k].map; t.wrapS = THREE.MirroredRepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  const aces = c => { const [r, g, b] = c.map(v => v * 1.38 / .6), f = v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081), R = f(.59719 * r + .35458 * g + .04823 * b), G = f(.076 * r + .90834 * g + .01566 * b), B = f(.0284 * r + .13383 * g + .83777 * b); return [1.60475 * R - .53108 * G - .07367 * B, -.10208 * R + 1.10813 * G - .00605 * B, -.00327 * R - .07276 * G + 1.07602 * B]; };
  const untone = want => { let c = want.slice(); for (let i = 0; i < 60; i++) { const o = aces(c); c = c.map((v, k) => clamp(v * Math.pow(Math.min(want[k], .93) / Math.max(o[k], .001), .7), .0005, 8)); } return c; }; // the light that the camera curve turns into this colour
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), photoSky); sky.renderOrder = -1; scene.add(sky);
  const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), skyMat));
  const pm = new THREE.PMREMGenerator(renderer); let env = null;

  // ---- light
  const sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true;
  sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 24, bottom: -20, near: 1, far: 110 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
  sun.target.position.set(0, 0, -12); scene.add(sun, sun.target);
  const fill = new THREE.DirectionalLight('#fff', 1.05); fill.position.set(-4, 5, 9); scene.add(fill);
  scene.fog = new THREE.FogExp2('#fff', .0105);

  // ---- ground
  const pathT = rep(T.path, 2, 48), sideT = rep(T.ground, 40, 60);
  const pathMat = new THREE.MeshStandardMaterial({ ...pathT, roughness: .95, normalScale: new THREE.Vector2(1.15, 1.15) });
  earth(pathMat, 'path', `float edge = smoothstep(2.7, 3.85, abs(vG.x) + (gf(vG * 1.4) - .5) * 1.5), grit = gn(vG * 26.);
    diffuseColor.rgb *= mix(.74, 1.16, gf(vG * .42)) * mix(.9, 1.08, gn(vG * 7.)) * (1. + .1 * smoothstep(1.9, .2, abs(vG.x)));
    diffuseColor.rgb = mix(diffuseColor.rgb, uSoil * (.6 + .75 * grit), edge * .85);`, 'edge + smoothstep(.36, .62, gf(vG * .55 + 11.) + .12 * grit - .1 * smoothstep(1.9, .4, abs(vG.x)))');
  const sideMat = new THREE.MeshStandardMaterial({ ...sideT, roughness: 1 });
  earth(sideMat, 'side', `float big = gf(vG * .11), bare = smoothstep(5.4, 3.9, abs(vG.x) + (gf(vG * 1.4) - .5) * 1.8) + smoothstep(.66, .8, gf(vG * .33 + 40.)) * .45;
    diffuseColor.rgb *= mix(.6, 1.3, big) * mix(vec3(1.12, .98, .74), vec3(.9, 1.03, .92), gf(vG * .23 + 9.));
    diffuseColor.rgb = mix(diffuseColor.rgb, uSoil * (.55 + .6 * gn(vG * 14.)), clamp(bare, 0., .9));`, '1.');
  if (T.snow) { SNOWC.value = T.snow.map; SNOWN.value = T.snow.normalMap; }
  const openMat = new THREE.MeshStandardMaterial({ map: T.ground.map, normalMap: T.ground.normalMap, roughness: .95 }); let openT = null;
  earth(openMat, 'open', `diffuseColor.rgb *= mix(.86, 1.12, gf(vG * .13)) * mix(.95, 1.05, gn(vG * .9));`, '0.');
  const PL = 192, plane = (w, m, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, PL), m); p.rotation.x = -Math.PI / 2; p.position.set(0, y, -PL / 2 + 16); p.receiveShadow = true; scene.add(p); return p; };
  const sideP = plane(160, sideMat, -.03), pathP = plane(7.8, pathMat, 0), openP = plane(480, openMat, 0);

  // ---- distant hills
  const HAZE = { value: scene.fog.color }, hazy = (m, a) => { m.onBeforeCompile = s => { s.uniforms.uHaze = HAZE; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uHaze;').replace('#include <tonemapping_fragment>', `gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, ${a.toFixed(2)});\n#include <tonemapping_fragment>`); }; m.customProgramCacheKey = () => 'hazy' + a; return m; }; // photographed rock, faded by distance
  const hills = [];
  for (let k = 0; k < 3; k++) {
    const g = new THREE.PlaneGeometry(620, 1, LOW ? 260 : 440, LOW ? 10 : 18), p = g.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), v = p.getY(i) + .5;
      const ridge = (7 + k * 9) * (.3 + (1 - Math.abs(fbm((x / 620 + .5) * .999, .13 + k * .29, 7 + k * 4, 6) * 2 - 1)) * 1.05) * mix(.55, 1, sstep(0, 90, Math.abs(x) + k * 40));
      p.setXYZ(i, x, v * ridge - 3, -(1 - v) * -16); g.attributes.uv.setXY(i, x / 34 + k * .3, v * ridge / 30 + k * .4); const n = fbm((x / 620 + .5) * .999, v * .4, 64, 4); col.push(.72 + n * .55, .72 + n * .55, .72 + n * .55);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, hazy(new THREE.MeshStandardMaterial({ map: T.hill.map, vertexColors: true, roughness: 1, fog: false, side: THREE.DoubleSide }), .5 + k * .14));
    m.position.z = -168 - k * 34; scene.add(m); hills.push(m);
  }
  // scanned cliffs set into the ridges
  let cn = 0; const vary = (a, b) => a + (b - a) * hash2(++cn * 7.3, 3.1); // own numbers, so the trees keep their places
  for (const [j, n] of ['cliffA', 'cliffB'].entries()) for (let k = 0; k < 2; k++) {
    const N = 13, m = new THREE.InstancedMesh(scan(n), hazy(new THREE.MeshStandardMaterial({ ...T[n], roughness: 1, fog: false, side: THREE.DoubleSide }), .5 + k * .16), N), o = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2 + j * .5 + vary(-.2, .2)) * 44, h = (k ? 34 : 24) * vary(.7, 1.15) * mix(.62, 1, sstep(0, 110, Math.abs(x))) * (j ? 1.1 : .85); o.position.set(x, -h * .3, -197 - k * 33 - j * 5); o.rotation.set(0, vary(-.35, .35), vary(-.12, .12) + (j ? (i % 2 ? .18 : -.18) : 0)); o.scale.set(h * (j ? 2.1 : 1.15), h, h); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
    m.frustumCulled = false; scene.add(m); hills.push(m);
  }

  // ---- instanced scenery
  const O = new THREE.Object3D(), tint = new THREE.Color();
  // Two detail levels: instances closer than o.near (46 m) use geo, the rest use o.lo.
  // Shadows only reach the near ones, and are cast by the light model.
  const sets = {}; let SET = 'grass'; W.sets = sets; // scenery by kind, so a place can show only what belongs there
  const inSet = o => { if (!sets[SET]) scene.add(sets[SET] = new THREE.Group()); sets[SET].add(o); return o; };
  const lods = []; W.near = 1; // lowered on slow devices
  function scatter(geo, mat, n, L, place, o = {}) {
    const grp = new THREE.Group(), M = new Float32Array(n * 16), C = new Float32Array(n * 3), Z = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      O.position.set(0, 0, 0); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); tint.setRGB(1, 1, 1);
      Z[i] = place(i, O, tint); O.position.z = 0; O.updateMatrix(); O.matrix.toArray(M, i * 16); tint.toArray(C, i * 3);
    }
    const make = (src, m) => {
      const g = src.clone(), im = new THREE.InstancedMesh(g, m, n); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      g.setAttribute('aZ', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); im.frustumCulled = false; im.receiveShadow = true; grp.add(im); return im;
    };
    const hi = make(geo, mat), lo = make(o.lo || geo, mat), sh = o.cast ? make(o.lo || geo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, alphaMap: o.alpha || null, alphaTest: o.alpha ? .35 : 0, side: THREE.DoubleSide })) : null; // three copies map and alphaTest from here into the depth material
    if (sh) { sh.castShadow = true; sh.receiveShadow = false; const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: o.alpha || null, alphaTest: o.alpha ? .35 : 0, side: THREE.DoubleSide }); sh.customDepthMaterial = patchWrap(d, L, o.wind || 0); }
    const write = (im, k, i) => { im.instanceMatrix.array.set(M.subarray(i * 16, i * 16 + 16), k * 16); im.instanceColor.array.set(C.subarray(i * 3, i * 3 + 3), k * 3); im.geometry.attributes.aZ.array[k] = Z[i]; };
    const was = new Int8Array(n).fill(-1);
    lods.push(scroll => {
      let change = false;
      for (let i = 0; i < n; i++) { const z = (Z[i] + scroll) % L - (L - 14), k = z > -(o.near || 46) * W.near ? 1 : 0; if (k !== was[i]) { was[i] = k; change = true; } }
      if (!change) return;
      let a = 0, b = 0; for (let i = 0; i < n; i++) if (was[i]) { write(hi, a, i); if (sh) write(sh, a, i); a++; } else write(lo, b++, i);
      hi.count = a; lo.count = b; if (sh) sh.count = a;
      for (const im of [hi, lo, sh]) if (im) { im.visible = im.count > 0; im.instanceMatrix.needsUpdate = im.instanceColor.needsUpdate = im.geometry.attributes.aZ.needsUpdate = true; }
    });
    grp.userData.recolour = f => { for (let i = 0; i < n; i++) { tint.set(f(i)); tint.toArray(C, i * 3); } was.fill(-1); };
    return inSet(grp);
  }
  const side = i => i % 2 ? 1 : -1;

  // scanned grass and wild plants as crossed cut-outs; tiles of the plant sheet are [x, y, w, h] in eighths
  const cross = (t, w, h, n = 2, drop = .03) => merge(Array.from({ length: n }, (_, k) => {
    const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv, N = g.attributes.normal; for (let i = 0; i < 4; i++) { U.setXY(i, (t[0] + .02 + U.getX(i) * (t[2] - .04)) / 8, 1 - (t[1] + .02 + (1 - U.getY(i)) * (t[3] - .04)) / 8); }
    put(g, 0, h / 2 - drop, 0); g.rotateY(k * Math.PI / n); for (let i = 0; i < 4; i++) N.setXYZ(i, 0, 1, .25); return { g }; }));
  const plantMat = w => season(foliage(patchWrap(new THREE.MeshStandardMaterial({ ...T.plant, alphaTest: .35, side: THREE.DoubleSide, roughness: .8, vertexColors: true }), 74, w), '.25', '.0'), 1), lawnMat = plantMat(.06);
  const PER = LOW ? 330 : 950, clumps = [];
  for (let k = 0; k < 4; k++) clumps.push(scatter(cross([(k % 2) * 4, (k >> 1) * 2, 4, 2], 1.25, .625), lawnMat, PER, 74, (i, o, c) => {
    const d = Math.pow(rnd(), 1.5) * 17, z = rnd() * 74, x = side(i) * (4.05 + d), m = tileNoise(x * .5 + 60, z * .35, 26), sc = rr(.75, 1.2) * mix(.7, 1.35, m) * (d < .5 ? .7 : 1), v = rr(.8, 1.15);
    o.position.x = x; o.rotation.y = rr(-.8, .8) + (rnd() < .5 ? 3.14 : 0); o.scale.set(sc * 1.25, sc * rr(.75, 1.1), sc * 1.25); c.setRGB(v * mix(1.08, .95, m), v, v * .95); return z; }));
  W.grass = { get count() { return clumps.filter(c => c.visible).length * PER; }, set count(n) { clumps.forEach((c, i) => c.visible = i < Math.max(1, Math.floor(n / PER))); } };
  const wild = (name, list, n, x1, big) => { const g = new THREE.Group(); SET = name; inSet(g); for (const [t, s] of list) g.add(scatter(cross([(t % 4) * 2, 4 + (t >> 2) * 2, 2, 2], s, s, 2, s * .05), lawnMat, n, 74, (i, o, c) => { o.position.x = side(i) * (4.05 + Math.pow(rnd(), 1.4) * x1); o.rotation.y = rnd() * 6.28; o.scale.setScalar(rr(.8, big)); const v = rr(.9, 1.2); c.setRGB(v, v, v); return rnd() * 74; })); return g; };
  W.flowers = wild('flowers', [[0, .5], [1, .45], [2, .5], [3, .45]], LOW ? 26 : 70, 6, 1.4); wild('weeds', [[4, .85], [5, .8], [6, .9], [7, 1.3]], LOW ? 12 : 34, 9, 1.35);
  const leafMat = season(foliage(patchWrap(new THREE.MeshStandardMaterial({ ...T.leaf, alphaTest: .35, side: THREE.DoubleSide, roughness: .62, vertexColors: true }), 170, .012), '.22', '.16'));
  T.leaf.map.anisotropy = T.leaf.alphaMap.anisotropy = 4;
  const barkMat = patchWrap(new THREE.MeshStandardMaterial({ ...rep(T.bark, 1, 1.4), roughness: 1, normalScale: new THREE.Vector2(1.6, 1.6) }), 170, .012);
  // Crowns: every card is a photograph of a real branch, standing where the scanned tree has leaves.
  function crown(at, tiles, size, per) { // at: [x, y, z, density]
    const mid = new THREE.Vector3(), out = new THREE.Vector3(), q = new THREE.Vector3(), c = new THREE.Vector3(); let top = -9, low = 99; for (const p of at) { mid.x += p[0] / at.length; mid.y += p[1] / at.length; mid.z += p[2] / at.length; top = Math.max(top, p[1]); low = Math.min(low, p[1]); }
    let far = 0; for (const p of at) far = Math.max(far, c.fromArray(p).distanceTo(mid)); const L = [];
    for (const p of at) for (let k = 0; k < Math.floor(per * mix(.6, 1.25, clamp(p[3])) + rnd()); k++) {
      const s = size * rr(.85, 1.25), g = new THREE.PlaneGeometry(s, s), U = g.attributes.uv, P = g.attributes.position, N = g.attributes.normal, t = tiles[Math.floor(rnd() * tiles.length)], fl = rnd() < .5;
      for (let i = 0; i < 4; i++) U.setXY(i, ((t % 4) + (fl ? 1 - U.getX(i) : U.getX(i))) / 4, 1 - ((t >> 2) + 1 - U.getY(i)) / 4);
      c.set(p[0] + rr(-.16, .16), p[1] + rr(-.16, .16), p[2] + rr(-.16, .16)); out.copy(c).sub(mid).divideScalar(far); const r = out.length(); out.y += .35; out.normalize();
      put(g, c.x, c.y, c.z, rr(-.9, .9), rnd() * 6.28, rr(-.7, .7)); for (let i = 0; i < 4; i++) { q.fromBufferAttribute(P, i).sub(c).multiplyScalar(.8 / s).add(out).normalize(); N.setXYZ(i, q.x, q.y, q.z); }
      const v = mix(.42, 1.12, clamp(r * .75 + (c.y - low) / (top - low) * .4)); L.push({ g, color: new THREE.Color(v, v, v) });
    }
    return merge(L);
  }
  const ISLE = [0, 1, 2, 3, 4, 5, 6, 7], LOCUST = [8, 9, 10, 11, 12, 13, 14, 15];
  const kinds = [{ s: 1.55, tiles: ISLE }, { s: 1.85, tiles: ISLE }, { s: 1.75, tiles: LOCUST }];
  W.leaves = [];
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d'), sgr = sx.createRadialGradient(64, 64, 4, 64, 64, 64); sgr.addColorStop(0, 'rgba(0,0,0,.72)'); sgr.addColorStop(.35, 'rgba(0,0,0,.36)'); sgr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sgr; sx.fillRect(0, 0, 128, 128);
  W.shadeT = new THREE.CanvasTexture(sc);
  const shadeG = new THREE.PlaneGeometry(3.4, 3.4, 4, 4).rotateX(-Math.PI / 2), shadeM = patchWrap(new THREE.MeshBasicMaterial({ map: W.shadeT, transparent: true, depthWrite: false }), 170);
  SET = 'trees'; kinds.forEach((k, ki) => {
    const sized = g => g.scale(k.s, k.s, k.s).translate(0, -.12, 0), geoW = sized(scan('trunk' + ki)), farW = sized(scan('trunk' + ki + 'far')), limbs = sized(scan('limb' + ki)), P = limbs.attributes.position, U = limbs.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, (P.getX(i) + P.getZ(i)) * .55, P.getY(i) * .35);
    const none = new THREE.BufferGeometry(); for (const a of ['position', 'normal']) none.setAttribute(a, new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); none.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 2));
    const at = ENV.cards[ki].map(p => [p[0] * k.s, p[1] * k.s - .12, p[2] * k.s, p[3]]), size = .82 * k.s, geoL = crown(at, k.tiles, size, LOW ? 1.3 : 1.9), farL = crown(at.filter((p, i) => i % 3 === 0), k.tiles, size * 1.4, LOW ? 1 : 1.25), trunkMat = patchWrap(new THREE.MeshStandardMaterial({ ...T['trunk' + ki], roughness: .95, normalScale: new THREE.Vector2(1.4, 1.4) }), 170, .012); trunkMat.color.setScalar(1.5);
    const n = LOW ? 16 : 26, spots = [];
    for (let i = 0; i < n; i++) spots.push({ x: side(i + ki) * (i % 3 ? rr(10.5, 34) : rr(7.6, 9.6)), z: (i + rr(0, .8)) * 170 / n, s: rr(.85, 1.3), r: rnd() * 6.28, v: rr(.8, 1.15), w: rr(-.1, .1) });
    const place = lf => (i, o, c) => { const s = spots[i]; o.position.x = s.x; o.rotation.y = s.r; o.scale.set(s.s, s.s * (1 + s.w), s.s); if (lf) c.setRGB(s.v * (1 + s.w), s.v, s.v * .92); return s.z; };
    scatter(geoW, trunkMat, n, 170, place(0), { lo: farW, cast: true, wind: .012 }); scatter(limbs, barkMat, n, 170, place(0), { lo: none, near: 34, wind: .012 });    scatter(shadeG, shadeM, n, 170, (i, o) => { const s = spots[i]; o.position.x = s.x; o.position.y = .01; o.scale.setScalar(s.s); return s.z; });
    const nf = LOW ? 7 : 18, back = Array.from({ length: nf }, (_, i) => ({ x: side(i) * rr(24, 66), z: (i + rnd()) * 170 / nf, s: rr(.9, 1.6), r: rnd() * 6.28, v: rr(.62, .95) })), far = lf => (i, o, c) => { const s = back[i]; o.position.x = s.x; o.rotation.y = s.r; o.scale.setScalar(s.s); if (lf) c.setRGB(s.v, s.v, s.v * .95); return s.z; };
    scatter(farW, trunkMat, nf, 170, far(0)); scatter(farL, leafMat, nf, 170, far(1));
    W.leaves.push(scatter(geoL, leafMat, n, 170, place(1), { lo: farL, cast: true, alpha: T.leaf.alphaMap, wind: .012 }));
  });
  // bushes, rocks, flowers
  const lump = Array.from({ length: LOW ? 60 : 110 }, () => { const a = rnd() * 6.28, r = Math.sqrt(rnd()), y = rnd(); return [Math.cos(a) * r * .95 * (1 - y * .45), .12 + y * .8 * (1 - r * .35), Math.sin(a) * r * .7 * (1 - y * .45), 1]; }), bush = crown(lump, ISLE, .62, 1), farBush = crown(lump.slice(0, 24), ISLE, .95, 1);
  SET = 'bush'; scatter(bush, leafMat, 34, 170, (i, o, c) => { o.position.x = side(i) * rr(5.2, 13); o.rotation.y = rnd() * 6; const s = rr(.7, 1.4); o.scale.set(s, s, s); const v = rr(.6, .9); c.setRGB(v, v, v * .9); return (i + rnd()) * 5; }, { lo: farBush, cast: true, alpha: T.leaf.alphaMap, wind: .012 });
  // scanned boulders and stones
  SET = 'boul'; for (let k = 0; k < 6; k++) scatter(scan('boul' + k), W.boulM = W.boulM || patchWrap(new THREE.MeshStandardMaterial({ ...T.boul, roughness: .95 }), 170), 5, 170, (i, o, c) => { const q = rnd(); o.position.x = (i + k) % 2 ? 5.2 + q * 7 : -6.2 - q * 6; const s = rr(.8, 1.9); o.position.y = -.08 * s; o.rotation.y = rnd() * 6.28; o.scale.setScalar(s); c.setRGB(1.35, 1.3, 1.25); return (i + rnd()) * 34; }, { lo: scan('boul' + k + 'far'), cast: true });
  SET = 'stone'; for (const k of ['stoneA', 'stoneB']) scatter(scan(k), patchWrap(new THREE.MeshStandardMaterial({ ...T[k], roughness: .9 }), 74), 9, 74, (i, o, c) => { const s = rr(.14, .34); o.position.set(side(i) * rr(3.5, 4.6), -.02, 0); o.rotation.y = rnd() * 6.28; o.scale.setScalar(s); c.setRGB(1.5, 1.5, 1.45); return (i + rnd()) * 8.2; }, { lo: scan(k + 'far'), near: 20 });
  // loose stones and fallen leaves
  SET = 'peb'; for (let k = 0; k < 4; k++) scatter(scan('peb' + k), W.pebM = W.pebM || patchWrap(new THREE.MeshStandardMaterial({ ...T.peb, roughness: .9 }), 74), LOW ? 65 : 220, 74, (i, o, c) => { const s = Math.pow(rnd(), 2.5) * .22 + .04; o.position.set(side(i) * (i % 4 ? rr(2.9, 4.1) : rr(0, 3)), -.004, 0); o.rotation.set(rr(-.2, .2), rnd() * 6.28, rr(-.2, .2)); o.scale.setScalar(i % 4 ? s : s * .55); const v = rr(.6, 1.1); c.setRGB(v, v * .97, v * .92); return rnd() * 74; }, { lo: scan('peb' + k + 'far'), near: 17 });
  const fallen = D => { const g = new THREE.PlaneGeometry(.12, .22, D, D), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) * 5, y = P.getY(i) * 5; P.setZ(i, .05 * (x * x * 1.6 - Math.abs(y) * .7 + .3 * Math.sin(x * 6))); } g.computeVertexNormals(); return g.rotateX(-Math.PI / 2); };
  SET = 'litter'; W.litterN = LOW ? 220 : 650; W.litter = scatter(fallen(LOW ? 4 : 8), patchWrap(new THREE.MeshStandardMaterial({ ...T.fall, alphaTest: .4, side: THREE.DoubleSide, roughness: .7 }), 74), W.litterN, 74, (i, o) => { o.position.set(side(i) * (i % 3 ? rr(2.5, 5) : rr(0, 3)), .02, 0); o.rotation.set(rr(-.3, .3), rnd() * 6.28, rr(-.3, .3)); o.scale.setScalar(rr(.6, 1.25)); return rnd() * 74; }, { lo: fallen(1), near: 17 });

  // park furniture: fence, lamp posts, benches
  // a real fallen trunk, slimmed down to posts and rails; the sawn end points down or into a post
  const pole = (n, len, d, axis, roll = 0) => { const g = scan(n).rotateX(roll).scale(len / 2.1, d / .54, d / .54); return axis === 'y' ? g.rotateZ(Math.PI / 2) : axis === 'z' ? g.rotateY(Math.PI / 2) : g; };
  const woodMat = patchWrap(new THREE.MeshStandardMaterial({ ...T.log, roughness: .95, vertexColors: true }), 168); woodMat.color.setScalar(1.5);
  const fence = n => merge([{ g: put(pole(n, 1.35, .17, 'y', .6), 0, .48, 0) }, ...[[.84, 0], [.46, 2.4]].flatMap(([y, r]) => [-1, 1].map(s => ({ g: put(pole(n, 2.15, .115, 'z', r + s), 0, y + s * .012, s, s * .014) })))]);
  SET = 'fence'; scatter(fence('pole'), woodMat, 42, 168, (i, o) => { o.position.x = 4.35; return i * 4; }, { lo: fence('polefar'), cast: true, near: 26 });
  SET = 'lamp'; const iron = patchWrap(new THREE.MeshStandardMaterial({ ...T.lamp, roughness: .55, metalness: .35 }), 168), glow = patchWrap(new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffe2a8', emissiveIntensity: .55, roughness: .3 }), 168);
  const post = (i, o) => { o.position.x = -4.45; o.rotation.y = Math.PI / 2; o.scale.setScalar(1.05); return i * 24; }; scatter(scan('lamp0'), iron, 7, 168, post, { cast: true }); scatter(scan('lamp1'), glow, 7, 168, post); scatter(scan('lamp2'), glow, 7, 168, post);
  SET = 'bench'; scatter(scan('bench').rotateY(Math.PI / 2), patchWrap(new THREE.MeshStandardMaterial({ ...T.bench, roughness: .7 }), 168), 5, 168, (i, o, c) => { o.position.x = -4.95; o.scale.setScalar(1.35); c.setRGB(1.2, 1.15, 1.1); return 12 + i * 33.6; }, { cast: true });
  // a row of real trees on the horizon
  W.line = [0, 1].map(k => { const m = season(new THREE.MeshBasicMaterial({ map: T.line.map.clone(), alphaMap: T.line.alphaMap.clone(), alphaTest: .3, side: THREE.DoubleSide })); for (const t of [m.map, m.alphaMap]) { t.repeat.set(5, 1); t.offset.x = k * .37; t.wrapT = THREE.ClampToEdgeWrapping; } const p = new THREE.Mesh(new THREE.PlaneGeometry(430, 11 + k * 5), m); p.position.set(0, 3 + k * 3, -122 - k * 26); scene.add(p); return p; });
  // ---- answer gate
  const gm = { wood: new THREE.MeshStandardMaterial({ ...T.wood, roughness: .85, color: '#d5d0cc' }), log: new THREE.MeshStandardMaterial({ ...T.log, roughness: .95 }), steel: new THREE.MeshStandardMaterial({ color: '#2a3431', metalness: .8, roughness: .35 }) };
  gm.log.color.setScalar(1.6); const gate = new THREE.Group(); gate.visible = false; scene.add(gate);
  const mesh = (g, m, x = 0, y = 0, z = 0, par = gate) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const posts = [0, 1, 2, 3].map(k => { const g = new THREE.Group(); gate.add(g); mesh(pole('pole', 4.4, .25, 'y', k * 1.7), gm.log, 0, 2.1, 0, g); return g; });
  for (const s of [1, -1]) mesh(pole('pole', 4, .29, 'x', s).rotateY(s > 0 ? 0 : Math.PI), gm.log, s * 1.95, 4.2, 0);
  W.signs = [0, 1, 2].map(() => {
    const c = document.createElement('canvas'); c.width = 640; c.height = 352; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const g = new THREE.Group(); gate.add(g);
    const frame = mesh(woody(rbox(2.12, 1.24, .1, .03)), gm.wood, 0, 0, -.03, g);
    const face = mesh(new THREE.PlaneGeometry(2, 1.1), new THREE.MeshStandardMaterial({ map: tex, roughness: .45, emissive: '#fff', emissiveMap: tex, emissiveIntensity: .22 }), 0, 0, .025, g);
    for (const x of [-.8, .8]) mesh(new THREE.CylinderGeometry(.018, .018, .4, seg(10)), gm.steel, x, .75, 0, g);
    g.position.y = 3.35; return { c, tex, g, face, frame };
  });
  W.gate = gate;
  W.drawSign = (i, text, state) => {
    const s = W.signs[i], g = s.c.getContext('2d'), w = 640, h = 352; s.text = text;
    g.fillStyle = state === 'ok' ? '#1f9a55' : state === 'bad' ? '#c8372d' : '#fdfdf8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = state ? '#ffffff' : '#17483a'; g.lineWidth = 12; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 26); g.stroke();
    if (text[0] === '#') { g.fillStyle = text; g.strokeStyle = '#8f9a94'; g.lineWidth = 5; g.beginPath(); g.roundRect(150, 70, 340, 212, 40); g.fill(); g.stroke(); s.tex.needsUpdate = true; return; }
    g.fillStyle = state ? '#fff' : '#0e2b22'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = /[\u0590-\u06ff]/.test(text) ? 'rtl' : 'ltr';
    let lines = [text], size = [...text].length <= 3 ? 220 : 150; const F = z => g.font = `700 ${z}px Rubik, "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    F(size); if (g.measureText(text).width > 900 && text.includes(' ')) { const p = text.split(' '), m = Math.ceil(p.length / 2); lines = [p.slice(0, m).join(' '), p.slice(m).join(' ')]; size = 130; }
    while (size > 40 && (F(size), Math.max(...lines.map(l => g.measureText(l).width)) > w - 90)) size -= 6;
    lines.forEach((l, k) => g.fillText(l, w / 2, h / 2 + 8 + (k - (lines.length - 1) / 2) * size * 1.08)); s.tex.needsUpdate = true;
  };
  W.setLanes = xs => {
    const n = xs.length, half = n === 2 ? 1.55 : 1.15, edges = xs.map(x => x - half).concat(xs[n - 1] + half);
    posts.forEach((p, i) => { p.visible = i < edges.length; if (p.visible) p.position.x = edges[i]; });
    W.signs.forEach((s, i) => { s.g.visible = i < n; if (i < n) s.g.position.x = xs[i]; });
  };

  // ---- collectables and obstacles
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .13 : .27; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const starG = new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelSize: .035, bevelThickness: .045, bevelSegments: seg(5) }); starG.center();
  const starM = new THREE.MeshStandardMaterial({ color: '#ffc23a', metalness: .9, roughness: .22, emissive: '#7a4a00', emissiveIntensity: .35 });
  W.stars = Array.from({ length: 14 }, () => { const m = mesh(starG, starM, 0, 0, 0, scene); m.visible = false; return m; });
  const logEnd = document.createElement('canvas'); logEnd.width = logEnd.height = 128; const le = logEnd.getContext('2d'); le.fillStyle = '#d8b07a'; le.fillRect(0, 0, 128, 128);
  for (let r = 60; r > 2; r -= 5) { le.strokeStyle = `rgba(110,68,30,${rr(.3, .7)})`; le.lineWidth = rr(1, 2.6); le.beginPath(); le.ellipse(64 + rr(-1, 1), 64, r, r * rr(.94, 1), 0, 0, 7); le.stroke(); }
  const endT = new THREE.CanvasTexture(logEnd); endT.colorSpace = THREE.SRGBColorSpace;
  const logM = new THREE.MeshStandardMaterial({ ...T.log, roughness: .95 }), endM = new THREE.MeshStandardMaterial({ map: endT, roughness: .9 }), logG = scan('log').scale(.85, .85, .85), lift = -.24 - ENV.cut[4] * .85; logG.translate(0, lift, 0); logM.color.setScalar(1.6);
  W.logs = Array.from({ length: 3 }, () => { const m = mesh(logG, logM, 0, .25, 0, scene), e = mesh(new THREE.CircleGeometry(ENV.cut[2] * .85, 28), endM, (ENV.cut[3] + .03) * .85, ENV.cut[0] * .85 + lift, ENV.cut[1] * .85, m); e.rotation.y = -Math.PI / 2; m.visible = false; return m; });
  // ---- confetti / snow
  const NC = 110, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(.09, .14), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5 }), NC), cp = [];
  conf.frustumCulled = false; scene.add(conf);
  for (let i = 0; i < NC; i++) { cp.push({ y: -9, x: 0, z: 0, vx: 0, vy: 0, vz: 0, r: rnd() * 6 }); conf.setColorAt(i, tint.set(['#ffc72c', '#e8463c', '#2f8fd8', '#38a85a', '#ffffff'][i % 5])); }
  W.burst = x => { for (const p of cp) Object.assign(p, { x: x + rr(-.6, .6), y: rr(1.6, 3), z: rr(-2.5, -.5), vx: rr(-3, 3), vy: rr(1.5, 6), vz: rr(-3, 1) }); };
  const NS = LOW ? 500 : 1300, sp = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { sp[i * 3] = rr(-22, 22); sp[i * 3 + 1] = rr(0, 14); sp[i * 3 + 2] = rr(-45, 8); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const fc = document.createElement('canvas'); fc.width = fc.height = 32; const fg = fc.getContext('2d'), gr = fg.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff0'); fg.fillStyle = gr; fg.fillRect(0, 0, 32, 32);
  const snow = new THREE.Points(sg, new THREE.PointsMaterial({ size: .13, map: new THREE.CanvasTexture(fc), transparent: true, depthWrite: false })); snow.frustumCulled = false; scene.add(snow);

  // A place is unpacked when it is chosen, so a phone holds one at a time.
  const picture = async (b, colour) => { const im = new Image(); im.src = 'data:image/webp;base64,' + b; await im.decode(); const t = new THREE.Texture(im); t.anisotropy = 8; if (colour) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  let here = null, asked = '';
  W.setTheme = async id => {
    if (!THEMES[id]) id = 'park'; asked = id; const t = THEMES[id]; if (!t.place) { show(id); return; }
    let p; try { const d = PLACES[id], [sky, map, normalMap] = await Promise.all([picture(d.sky, 1), t.size ? picture(d.gnd, 1) : null, t.size ? picture(d.nor) : null]); p = { sky, map, normalMap, hz: t.size ? d.hz.map((v, i) => v * .35 + d.mean[i] * .65) : d.hz }; } catch (e) { show('park'); return; }
    if (asked !== id) { for (const k of [p.sky, p.map, p.normalMap]) if (k) k.dispose(); return; } show(id, p);
  };
  function show(id, p) {
    const t = THEMES[id]; W.theme = id;
    if (p) { p.sky.wrapS = THREE.MirroredRepeatWrapping; p.sky.generateMipmaps = false; p.sky.minFilter = THREE.LinearFilter; if (p.map) for (const k of [p.map, p.normalMap]) { k.wrapS = k.wrapT = THREE.RepeatWrapping; k.repeat.set(480 / t.size, PL / t.size); } }
    openT = p && p.map ? p : null; openP.visible = !!openT; sideP.visible = !openT; pathP.visible = !openT || !!t.dirt; openP.position.y = t.dirt ? -.03 : 0; if (openT) { openMat.map = p.map; openMat.normalMap = p.normalMap; openMat.color.set(t.ground).multiplyScalar(t.bright || 1); }
    const has = k => !t.only || t.only.includes(k); for (const k in sets) sets[k].visible = has(k); for (const o of [...hills, ...W.line]) o.visible = !p;
    skyU.top.value.set(t.top); skyU.hor.value.set(t.hor); skyU.sun.value.set(t.sun); skyU.gnd.value.set(t.ground).lerp(new THREE.Color('#a89f90'), .65); skyU.dir.value.fromArray(t.dir).normalize(); skyU.cover.value = t.cloud;
    sun.color.set(t.sun); sun.intensity = t.I; sun.position.copy(skyU.dir.value).multiplyScalar(55).add(sun.target.position);
    { const c = new THREE.Color(), gain = p ? 1 : t.sky[1], h = (p ? p.hz : ENV.sky[t.sky[0].slice(3)]).map(v => Math.min(1, new THREE.Color().setRGB(v / 255, 0, 0, THREE.SRGBColorSpace).r * gain)); photoU.map.value = p ? p.sky : T[t.sky[0]].map; photoU.gain.value = gain; scene.fog.color.setRGB(...untone(h)); for (const [u, k, a] of [[LEAF, t.lt, 'x'], [LAWN, t.gt, 'y']]) { c.set(k[0]); u.value.set(c.r, c.g, c.b, k[1]); GAIN.value[a] = k[2]; } } sideMat.color.set(t.ground).multiplyScalar(1.25); pathMat.color.set(t.path).multiplyScalar(1.2);
    hills.forEach((h, k) => h.material.color.set(t.hill).lerp(new THREE.Color('#fff'), .45).multiplyScalar(t.snow ? 3.2 : 1.9));
    W.leaves[0].visible = true; snow.visible = !!t.snow; SNOW.value = t.snow && T.snow ? 1 : 0; W.flowers.visible = !t.snow && has('flowers'); W.litter.visible = !t.snow; if (t.litter) W.litter.userData.recolour(i => t.litter[i % 4]); SOIL.value.set(t.soil);
    if (env) env.dispose(); env = pm.fromScene(envScene, 0, .1, 100); scene.environment = env.texture; W.envI = t.env;
    scene.traverse(o => { if (o.isMesh) [].concat(o.material).forEach(m => { if ('envMapIntensity' in m) m.envMapIntensity = t.env; }); });
    if (here) for (const k of [here.sky, here.map, here.normalMap]) if (k) k.dispose(); here = p || null;
  }
  W.update = (dt, dist, calm) => {
    TIME.value += dt; SCROLL.value = dist % (74 * 170 * 168); for (const f of lods) f(SCROLL.value);
    const v = dist / PL; for (const x of [pathT.map, pathT.normalMap]) x.offset.y = (v * 48) % 1; for (const x of [sideT.map, sideT.normalMap]) x.offset.y = (v * 60) % 1; if (openT) for (const x of [openT.map, openT.normalMap]) x.offset.y = (v * x.repeat.y) % 1;
    for (let i = 0; i < NC; i++) { const p = cp[i]; if (p.y > -1) { p.vy -= 9 * dt; p.vx *= .985; p.vy = Math.max(p.vy, -2.6); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += dt * 7; } O.position.set(p.x, p.y, p.z); O.rotation.set(p.r, p.r * .7, p.r * .3); O.scale.setScalar(p.y > 0 ? 1 : .001); O.updateMatrix(); conf.setMatrixAt(i, O.matrix); }
    conf.instanceMatrix.needsUpdate = true;
    if (snow.visible) { const dz = dist - (W.ld || 0); for (let i = 0; i < NS; i++) { sp[i * 3 + 1] -= dt * (calm ? .7 : 1.3); sp[i * 3] += Math.sin(TIME.value + i) * dt * .3; sp[i * 3 + 2] += dz; if (sp[i * 3 + 1] < 0) sp[i * 3 + 1] += 14; if (sp[i * 3 + 2] > 8) sp[i * 3 + 2] -= 53; } sg.attributes.position.needsUpdate = true; }
    W.ld = dist;
  };
}
