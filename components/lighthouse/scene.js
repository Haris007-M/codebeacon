// The lighthouse in the homepage hero, drawn live with three.js.
// Real geometry, PBR textures (public/images/lighthouse), planar water reflections,
// ray-marched volumetric fog and beams, and bloom from the emissive lamp and windows.
// Units: the tower is about 5 tall, the sea is y = 0, +z points at the visitor.
import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Seconds until the opening shot has finished. */
export const INTRO = 5.2;

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const span = (t, start, length) => clamp((t - start) / length);
const easeOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const GROUND = 1.02; // height of the island's flat top
const LAMP = new THREE.Vector3(0, GROUND + 4.2, 0);

/* ---------- geometry helpers ---------- */
const place = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
const box = (w, h, d, x, y, z, ry = 0, rx = 0, rz = 0) => place(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
const cyl = (r1, r2, h, n, x, y, z, rx = 0, ry = 0, rz = 0) => place(new THREE.CylinderGeometry(r1, r2, h, n), x, y, z, rx, ry, rz);
const ring = (r, tube, y, n = 72) => place(new THREE.TorusGeometry(r, tube, 8, n), 0, y, 0, Math.PI / 2);
const lathe = (points, n = 96) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), n);
/** a thin bar between two points */
const bar = (a, b, r, n = 6) => {
  const from = new THREE.Vector3(...a), dir = new THREE.Vector3(...b).sub(from), g = new THREE.CylinderGeometry(r, r, dir.length(), n);
  g.translate(0, dir.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
  return g.translate(...a);
};
const merge = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));

/** World-space box mapping, so textures keep one scale on every surface. */
function boxUV(geometry, scale) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry, p = g.attributes.position, uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a);
    b.cross(c);
    const x = Math.abs(b.x), y = Math.abs(b.y), z = Math.abs(b.z);
    for (let k = i; k < i + 3; k++) {
      const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k);
      uv[k * 2] = (x > y && x > z ? Z : X) * scale;
      uv[k * 2 + 1] = (y > x && y > z ? Z : Y) * scale;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

const spheres = {};
/** A granite boulder: a sphere cut by random planes, then roughened. */
function boulder(seed, detail, sx, sy, sz, x, y, z) {
  const rnd = random(seed * 7919 + 13), cuts = Array.from({ length: 17 }, () => {
    const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u);
    return [s * Math.cos(a), u, s * Math.sin(a), 0.66 + rnd() * 0.27];
  });
  if (!spheres[detail]) { const s = new THREE.IcosahedronGeometry(1, detail); s.deleteAttribute("uv"); s.deleteAttribute("normal"); spheres[detail] = mergeVertices(s); }
  const g = spheres[detail].clone();
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let r = 1;
    for (const [nx, ny, nz, d] of cuts) { const k = v.x * nx + v.y * ny + v.z * nz; if (k > 0.2) r = Math.min(r, d / k); }
    r += Math.sin(v.x * 5.1 + seed) * Math.cos(v.z * 4.7 + seed * 2) * 0.03 + Math.sin(v.y * 11 + v.x * 9 + seed) * 0.014;
    v.multiplyScalar(r);
    p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  g.rotateY(rnd() * TAU);
  g.translate(x, y, z);
  g.computeVertexNormals();
  return boxUV(g, 0.62);
}

/* ---------- shaders ---------- */
const NOISE = /* glsl */ `
  float hash(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }`;

const SKY = {
  vertexShader: `varying vec3 d; void main(){ d = normalize(position); vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }`,
  fragmentShader: `varying vec3 d; ${NOISE}
  void main(){ vec3 v = normalize(d); float h = max(v.y, 0.);
    vec3 c = mix(vec3(.0085,.030,.050), vec3(.0016,.0042,.0125), smoothstep(0., .42, h));
    c += vec3(.014,.032,.042) * exp(-h * 11.);
    vec3 q = v / max(v.y + .14, .05); float n = noise(vec3(q.x * 1.1, q.z * 1.9, 1.)) * .55 + noise(vec3(q.x * 2.6, q.z * 4.4, 5.)) * .28 + noise(vec3(q.x * 6.1, q.z * 9.3, 9.)) * .17;
    float cloud = smoothstep(.5, .82, n) * smoothstep(.02, .2, v.y);
    vec3 cell = v * 330.; float s = hash(floor(cell)), r = length(fract(cell) - .5);
    c += vec3(.85,.93,1.) * step(.9962, s) * smoothstep(.46, .05, r) * (.12 + 1.5 * pow(fract(s * 7919.), 3.)) * smoothstep(.02, .22, v.y) * (1. - cloud);
    c = mix(c, vec3(.013,.025,.038), cloud * .6);
    gl_FragColor = vec4(c, 1.); }`,
};

const SCREEN = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/** Height fog, the glow around the lamp and both beams, marched against the depth buffer. */
const FOG = /* glsl */ `
  varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 inverseVP; uniform vec3 eye, lamp, beamDir; uniform float on, time; uniform highp sampler3D grain;
  float noise(vec3 x){ return texture(grain, (x + .5) / 32.).r; }
  float cloud(vec3 p){ vec3 q = p * vec3(.42, .8, .5) + vec3(time * .07, 0., time * .025); return noise(q) * .64 + noise(q * 2.3 + 7.) * .36; }
  vec3 beam(vec3 dir, vec3 ray, float far, float jitter){
    vec3 w = eye - lamp; float b = dot(ray, dir), D = 1. - b * b; if (D < .0004) return vec3(0.);
    float d = dot(ray, w), e = dot(dir, w), t0 = (b * e - d) / D, s0 = clamp(e + b * t0, .3, 24.);
    float R = .13 + .083 * s0, half_ = 2.6 * R / max(sqrt(D), .14), a = max(t0 - half_, .5), z = min(t0 + half_, far);
    if (z <= a) return vec3(0.);
    float step_ = (z - a) / 12., sum = 0.;
    for (int i = 0; i < 12; i++) { vec3 p = eye + ray * (a + (float(i) + jitter) * step_), q = p - lamp; float s = dot(q, dir); if (s < .22) continue;
      float r = length(q - dir * s), w_ = .13 + .083 * s, core = exp(-r * r / (w_ * w_) * 1.9) + .55 * exp(-r * r / (w_ * w_) * 14.);
      sum += core * exp(-s * .145) / (.55 + s * .16) * (.45 + 1.1 * cloud(p)); }
    float facing = pow(max(dot(-ray, dir), 0.), 6.);
    return vec3(1., .68, .32) * sum * step_ * (.38 + .5 * facing); }
  void main(){
    float z = texture2D(tDepth, vUv).x; vec4 f = inverseVP * vec4(vUv * 2. - 1., z * 2. - 1., 1.); vec3 to = f.xyz / f.w - eye;
    float far = min(length(to), 60.); vec3 ray = normalize(to);
    float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    // low fog lying on the sea
    float T = 1.; vec3 L = vec3(0.); float start = 5., st = (min(far, 46.) - start) / 14.;
    if (st > 0.) for (int i = 0; i < 14; i++) { vec3 p = eye + ray * (start + (float(i) + jitter) * st); if (p.y < -.2) break;
      float den = exp(-max(p.y, 0.) * 1.15) * smoothstep(.28, .8, cloud(p)) * .15 + .003;
      vec3 q = lamp - p; float ld = dot(q, q); vec3 lit = vec3(.011,.025,.037) + vec3(1., .62, .27) * on * (.75 / (1.5 + ld)) ;
      float a = exp(-den * st); L += T * (1. - a) * lit * 1.5; T *= a; }
    // closed-form glow of a point light in thin mist
    vec3 w = lamp - eye; float b = dot(w, ray), h = sqrt(max(dot(w, w) - b * b, .012)), g = (atan((far - b) / h) - atan(-b / h)) / h;
    L += vec3(1., .66, .30) * on * g * .021;
    L += on * (beam(beamDir, ray, far, jitter) + beam(-beamDir, ray, far, jitter));
    gl_FragColor = vec4(L, T); }`;

/** Tiling 32-cubed random values; the graphics card blends between them. */
function noiseVolume() {
  const rnd = random(97), t = new THREE.Data3DTexture(Uint8Array.from({ length: 32 ** 3 }, () => rnd() * 255), 32, 32, 32);
  t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

const COMBINE = `varying vec2 vUv; uniform sampler2D tScene, tFog; void main(){ vec4 f = texture2D(tFog, vUv); gl_FragColor = vec4(texture2D(tScene, vUv).rgb * f.a + f.rgb, 1.); }`;

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ base?: string, font?: string, word?: string }} [options]
 */
export async function createLighthouse(canvas, { base = "/images/lighthouse/", font = "sans-serif", word = "Solutions" } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const loader = new THREE.TextureLoader();
  const load = async (name, srgb, u = 1, v = 1) => {
    const t = await loader.loadAsync(`${base}${name}.webp`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u, v); t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const [rockC, rockN, rockR, towerC, paintN, slateC, slateN, waterN] = await Promise.all([
    load("rock-color", true), load("rock-normal"), load("rock-rough"), load("tower-color", true), load("paint-normal", false, 2, 2.2),
    load("slate-color", true), load("slate-normal"), load("water-normal"), document.fonts.load(`700 200px ${font}`),
  ]);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1.6, 0.5, 120);
  const small = [];
  const add = (g, material, cast = true, parent = scene) => { const m = new THREE.Mesh(g, material); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
  const std = (o) => new THREE.MeshStandardMaterial(o);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({ ...SKY, side: THREE.BackSide, depthWrite: false }));
  sky.frustumCulled = false;
  scene.add(sky);
  const pmrem = new THREE.PMREMGenerator(renderer);
  { const s = new THREE.Scene(), glow = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.3, 3.2) }));
    s.add(sky.clone()); glow.position.set(-22, 24, 20); s.add(glow); scene.environment = pmrem.fromScene(s, 0.02, 0.1, 100).texture; }
  scene.environmentIntensity = 2.6;

  /* ---------- lights ---------- */
  const moon = new THREE.DirectionalLight(0xa9c8ee, 1.75);
  moon.position.set(-9, 10, 9); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048);
  Object.assign(moon.shadow.camera, { left: -5, right: 5, top: 6, bottom: -4, near: 1, far: 34 }); moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.02; moon.shadow.radius = 3;
  const lampLight = new THREE.PointLight(0xffb45a, 0, 16, 1.7); lampLight.position.set(0.5, LAMP.y + 0.35, 1.5);
  const deckLight = new THREE.PointLight(0xffa844, 0, 2.6, 1.6); deckLight.position.set(0, LAMP.y - 0.2, 0.75);
  const porch = new THREE.PointLight(0xffa04a, 1.5, 3.2, 1.8); porch.position.set(1.32, GROUND + 0.42, 1.05);
  scene.add(moon, lampLight, deckLight, porch);

  /* ---------- materials ---------- */
  const white = std({ color: 0xcfc8b8, normalMap: paintN, roughness: 0.62 }), iron = std({ color: 0x18242e, metalness: 0.75, roughness: 0.42 });
  const trim = std({ color: 0xb9b19f, roughness: 0.6 }), stone = std({ map: rockC, normalMap: rockN, roughness: 0.85, color: 0xd8d2c6 });
  const copper = std({ color: 0x1c5f55, metalness: 0.55, roughness: 0.46, normalMap: paintN, normalScale: new THREE.Vector2(0.5, 0.5) });
  const brass = std({ color: 0xc08a3a, metalness: 1, roughness: 0.28 }), wood = std({ color: 0x123c3a, roughness: 0.55 });
  const glow = std({ color: 0x2a1604, emissive: 0xff9a3c, emissiveIntensity: 3.4, roughness: 0.3 });
  const rock = std({ map: rockC, normalMap: rockN, normalScale: new THREE.Vector2(1.15, 1.15), roughnessMap: rockR, roughness: 1 });
  rock.onBeforeCompile = (s) => { // wet and dark at the waterline, moss on flat tops
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; varying float vUp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz; vUp = normal.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; varying float vUp;")
      .replace("#include <map_fragment>", `#include <map_fragment>
        float ragged = sin(vW.x * 7.3) * .035 + sin(vW.z * 9.1 + vW.x * 4.) * .03, wet = 1. - smoothstep(.16, .42, vW.y + ragged);
        float moss = smoothstep(.62, .95, vUp) * smoothstep(.45, .85, vW.y + ragged) * smoothstep(.18, .42, diffuseColor.g);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075,.10,.045), moss * .7); diffuseColor.rgb *= mix(1., .34, wet);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .2, wet);");
  };

  // Building in slices keeps the page responsive while it happens.
  const breathe = () => new Promise((done) => setTimeout(done, 4));
  await breathe();

  /* ---------- tower ---------- */
  const tower = new THREE.Group(); tower.position.y = GROUND; scene.add(tower);
  const H = 3.5, radius = (y) => 0.4 + 0.24 * Math.pow(1 - y / H, 1.7);
  {
    const profile = Array.from({ length: 49 }, (_, i) => [radius((i / 48) * H), (i / 48) * H]);
    const body = lathe(profile, 128); body.rotateY(Math.PI);
    add(body, std({ map: towerC, normalMap: paintN, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.6 }), true, tower);
    // plinth, mouldings, corbels under the gallery
    add(boxUV(lathe([[0.66, -0.3], [0.8, -0.3], [0.8, 0.03], [0.77, 0.06], [0.72, 0.06], [0.72, 0.15], [0.69, 0.19], [0.63, 0.19]], 64), 1.1), stone, true, tower);
    const mould = [lathe([[0.4, 3.24], [0.44, 3.26], [0.45, 3.3], [0.43, 3.33], [0.4, 3.34]]), lathe([[0.4, 3.42], [0.46, 3.44], [0.55, 3.5], [0.64, 3.53], [0.655, 3.56], [0.655, 3.62], [0.63, 3.635], [0, 3.635]])];
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, s = Math.sin(a), c = Math.cos(a); mould.push(box(0.045, 0.13, 0.17, s * 0.5, 3.43, c * 0.5, a), box(0.045, 0.07, 0.07, s * 0.44, 3.34, c * 0.44, a)); }
    add(merge(mould), white, true, tower);
    // windows with reveals, sills, hoods and glazing bars
    const frames = [], panes = [], bars = [];
    for (const [y, a] of [[1.28, 0.12], [2.32, -0.2], [2.95, 0.55], [1.85, 1.75]]) {
      const slope = Math.atan((radius(y - 0.1) - radius(y + 0.1)) / 0.2), r = radius(y);
      const put = (g, list) => { g.rotateX(-slope); g.translate(0, y, r); g.rotateY(a); list.push(g); };
      put(box(0.03, 0.3, 0.07, -0.085, 0, 0.005), frames); put(box(0.03, 0.3, 0.07, 0.085, 0, 0.005), frames);
      put(box(0.25, 0.032, 0.12, 0, -0.16, 0.02), frames); put(box(0.23, 0.035, 0.1, 0, 0.16, 0.012), frames); put(box(0.13, 0.03, 0.08, 0, 0.19, 0.005), frames);
      put(box(0.145, 0.285, 0.02, 0, 0, 0.002), panes);
      put(box(0.01, 0.285, 0.012, 0, 0, 0.018), bars); put(box(0.145, 0.01, 0.012, 0, 0.05, 0.018), bars); put(box(0.145, 0.01, 0.012, 0, -0.05, 0.018), bars);
    }
    add(merge(frames), trim, true, tower); add(merge(panes), glow, false, tower); add(merge(bars), iron, false, tower);
    // door with an arched surround and steps
    const z = radius(0.3) + 0.02, arch = [], leaf = new THREE.Shape(); leaf.moveTo(-0.12, 0); leaf.lineTo(-0.12, 0.36); leaf.absarc(0, 0.36, 0.12, Math.PI, 0, true); leaf.lineTo(0.12, 0);
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; arch.push(box(0.055, 0.062, 0.12, Math.cos(a) * 0.155, 0.55 + Math.sin(a) * 0.155, z, 0, 0, a)); }
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) arch.push(box(i % 2 ? 0.05 : 0.068, 0.058, 0.12, s * 0.155, 0.225 + i * 0.061, z));
    add(boxUV(merge(arch), 1.3), stone, true, tower);
    add(new THREE.ExtrudeGeometry(leaf, { depth: 0.03, bevelEnabled: false }).translate(0, 0.19, z - 0.02), wood, false, tower);
    add(merge([box(0.006, 0.42, 0.006, -0.04, 0.4, z + 0.012), box(0.006, 0.42, 0.006, 0.04, 0.4, z + 0.012), box(0.2, 0.014, 0.008, 0, 0.3, z + 0.013), box(0.2, 0.014, 0.008, 0, 0.5, z + 0.013)]), iron, false, tower);
    add(new THREE.SphereGeometry(0.014, 10, 8).translate(0.075, 0.38, z + 0.022), brass, false, tower);
    add(boxUV(merge([box(0.46, 0.09, 0.2, 0, 0.12, 0.86), box(0.56, 0.09, 0.2, 0, 0.05, 1.0), box(0.66, 0.09, 0.22, 0, -0.02, 1.15)]), 1.2), stone, true, tower);
  }

  /* ---------- gallery and lantern ---------- */
  const lens = std({ color: 0xffe2ae, emissive: 0xffb24a, emissiveIntensity: 0, roughness: 0.12, transparent: true, opacity: 0.6, depthWrite: false });
  const bulb = new THREE.MeshBasicMaterial({ color: 0x000000 });
  {
    const rail = [3.72, 3.8, 3.88].map((y) => ring(0.61, 0.0065, y)); rail.push(ring(0.61, 0.013, 3.95));
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, x = Math.sin(a) * 0.61, z = Math.cos(a) * 0.61, post = i % 4 === 0; rail.push(cyl(post ? 0.013 : 0.0055, post ? 0.013 : 0.0055, 0.32, 8, x, 3.79, z)); if (post) rail.push(new THREE.SphereGeometry(0.021, 10, 8).translate(x, 3.975, z)); }
    add(merge(rail), iron, true, tower);
    add(lathe([[0.34, 3.63], [0.36, 3.65], [0.36, 3.86], [0.375, 3.88], [0.375, 3.91], [0.34, 3.93], [0, 3.93]], 64), copper, true, tower);
    // diagonal glazing bars, as on real lanterns
    const cage = [ring(0.335, 0.012, 3.94), ring(0.335, 0.008, 4.2), ring(0.335, 0.014, 4.47)], n = 12, at = (k, y) => [Math.sin((k / n) * TAU) * 0.335, y, Math.cos((k / n) * TAU) * 0.335];
    for (let i = 0; i < n; i++) { cage.push(bar(at(i, 3.94), at(i + 1, 4.2), 0.0058), bar(at(i + 1, 3.94), at(i, 4.2), 0.0058), bar(at(i, 4.2), at(i + 1, 4.47), 0.0058), bar(at(i + 1, 4.2), at(i, 4.47), 0.0058)); if (i % 3 === 0) cage.push(bar(at(i, 3.94), at(i, 4.47), 0.01)); }
    add(merge(cage), iron, true, tower);
    add(new THREE.CylinderGeometry(0.328, 0.328, 0.53, 48, 1, true).translate(0, 4.205, 0), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, roughness: 0.04, metalness: 0, envMapIntensity: 3, depthWrite: false }), false, tower);
    // Fresnel lens: stacked prism rings around the burner
    const prism = [[0.07, 3.97]]; for (let i = 0; i < 13; i++) { const y = 3.99 + i * 0.032, k = 1 - Math.pow(Math.abs(i - 6) / 7.4, 2.2), r = 0.09 + 0.1 * k; prism.push([r, y], [r + 0.018, y + 0.012], [r - 0.006, y + 0.03]); }
    prism.push([0.07, 4.42]);
    add(lathe(prism, 48), lens, false, tower);
    add(new THREE.SphereGeometry(0.085, 24, 16).scale(1, 1.5, 1).translate(0, 4.2, 0), bulb, false, tower);
    add(merge([cyl(0.1, 0.14, 0.05, 24, 0, 3.95, 0), cyl(0.09, 0.09, 0.03, 24, 0, 4.44, 0)]), brass, false, tower);
    // ribbed dome, ventilator, vane
    const dome = [[0.33, 4.46], [0.43, 4.47], [0.44, 4.5], [0.4, 4.53]]; for (let i = 0; i <= 14; i++) { const a = (i / 14) * 1.42; dome.push([0.375 * Math.cos(a), 4.54 + 0.32 * Math.sin(a)]); }
    add(lathe(dome, 72), copper, true, tower);
    const top = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; for (let k = 0; k < 8; k++) { const p = (q) => { const e = (q / 8) * 1.42, r = 0.379 * Math.cos(e); return [Math.sin(a) * r, 4.541 + 0.323 * Math.sin(e), Math.cos(a) * r]; }; top.push(bar(p(k), p(k + 1), 0.0075)); } }
    top.push(cyl(0.05, 0.065, 0.07, 20, 0, 4.88, 0), cyl(0.085, 0.085, 0.014, 20, 0, 4.92, 0), bar([0, 4.9, 0], [0, 5.42, 0], 0.0075), bar([-0.13, 5.2, 0.03], [0.15, 5.2, -0.035], 0.005), box(0.075, 0.06, 0.005, -0.13, 5.2, 0.03, 0.23), place(new THREE.ConeGeometry(0.022, 0.06, 10), 0.17, 5.2, -0.04, 0, 0.23, -Math.PI / 2));
    add(merge(top), iron, true, tower);
    add(new THREE.SphereGeometry(0.062, 24, 16).translate(0, 4.975, 0), brass, true, tower);
  }

  await breathe();
  /* ---------- keeper's cottage ---------- */
  {
    const c = new THREE.Group(); c.position.set(1.42, GROUND - 0.03, 0.18); c.rotation.y = -0.3; scene.add(c);
    const w = 1.12, d = 0.7, h = 0.52, peak = 0.4, wall = [box(w, h, d, 0, h / 2, 0)];
    const gable = new THREE.Shape(); gable.moveTo(-d / 2, 0); gable.lineTo(d / 2, 0); gable.lineTo(0, peak); gable.closePath();
    for (const x of [-w / 2, w / 2 - 0.05]) wall.push(new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }).rotateY(Math.PI / 2).translate(x, h, 0));
    const lime = std({ color: 0xc9c1af, normalMap: paintN.clone(), normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.8 }); lime.normalMap.repeat.set(1, 1);
    add(boxUV(merge(wall), 0.55), lime, true, c);
    add(boxUV(merge([box(w + 0.07, 0.1, d + 0.07, 0, 0.03, 0), box(0.17, 0.42, 0.2, -0.36, h + peak - 0.05, 0)]), 1.1), stone, true, c);
    const tilt = Math.atan2(peak, d / 2), len = Math.hypot(peak, d / 2) + 0.09;
    for (const s of [-1, 1]) { const g = new THREE.BoxGeometry(w + 0.14, 0.03, len, 1, 1, 1); const m = add(g, std({ map: slateC, normalMap: slateN, normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.42, color: 0xffffff }), true, c); m.position.set(0, h + peak / 2 - 0.012, s * (d / 4 + 0.02)); m.rotation.x = s * tilt; }
    const f = [], g = [], b = [], z = d / 2;
    for (const x of [-0.36, 0.36]) { g.push(box(0.17, 0.2, 0.01, x, 0.3, z + 0.004)); f.push(box(0.025, 0.24, 0.03, x - 0.095, 0.3, z), box(0.025, 0.24, 0.03, x + 0.095, 0.3, z), box(0.24, 0.025, 0.05, x, 0.185, z + 0.01), box(0.22, 0.025, 0.04, x, 0.415, z)); b.push(box(0.01, 0.2, 0.01, x, 0.3, z + 0.012), box(0.17, 0.01, 0.01, x, 0.3, z + 0.012)); }
    f.push(box(0.03, 0.4, 0.04, -0.105, 0.2, z), box(0.03, 0.4, 0.04, 0.105, 0.2, z), box(0.26, 0.03, 0.05, 0, 0.41, z), cyl(0.012, 0.012, w + 0.16, 8, 0, h - 0.01, z + 0.075, 0, 0, Math.PI / 2));
    g.push(new THREE.SphereGeometry(0.026, 12, 10).translate(0.165, 0.42, z + 0.05));
    add(merge(f), trim, true, c); add(merge(g), glow, false, c); add(merge(b), iron, false, c); add(box(0.18, 0.38, 0.02, 0, 0.2, z + 0.004), wood, false, c);
    add(merge([-0.4, -0.32].map((x) => cyl(0.028, 0.035, 0.1, 12, x, h + peak + 0.2, 0))), std({ color: 0x7c4a34, roughness: 0.8 }), true, c);
  }

  await breathe();
  /* ---------- island ---------- */
  const stones = [];
  {
    const rnd = random(4211), rocks = [], edge = (a, k) => [0.42 + Math.cos(a) * 2.35 * k, Math.sin(a) * 1.55 * k];
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU + rnd() * 0.16, [x, z] = edge(a, 0.93 + rnd() * 0.12), s = 0.55 + rnd() * 0.32; rocks.push([x, 0.22 + rnd() * 0.2, z, s * (1 + rnd() * 0.3), 0.6 + rnd() * 0.22, s, 9]); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + rnd() * 0.3, [x, z] = edge(a, 1.2 + rnd() * 0.18), s = 0.26 + rnd() * 0.36; rocks.push([x, -0.02 + rnd() * 0.14, z, s * 1.25, s * (0.6 + rnd() * 0.5), s, 8]); }
    for (let i = 0; i < 22; i++) { const a = rnd() * TAU, [x, z] = edge(a, 1.42 + rnd() * 0.5), s = 0.09 + rnd() * 0.19; rocks.push([x, -0.03 + rnd() * 0.03, z, s * 1.4, s, s, 5]); }
    for (let i = 0; i < 9; i++) { const a = rnd() * TAU, [x, z] = edge(a, 0.62 + rnd() * 0.2); if (Math.hypot(x, z) < 1 || (x > 0.7 && x < 2.2)) continue; rocks.push([x, GROUND - 0.03, z, 0.13, 0.09, 0.11, 5]); }
    const made = [];
    for (const [i, [x, y, z, sx, sy, sz, detail]] of rocks.entries()) { stones.push([x, z, Math.max(sx, sz)]); made.push(boulder(i + 3, detail, sx, sy, sz, x, y, z)); if (i % 12 === 11) await breathe(); }
    add(mergeGeometries(made), rock);
    await breathe();
    // turf
    const turf = new THREE.CircleGeometry(1, 72, 0, TAU); turf.rotateX(-Math.PI / 2);
    const g = new THREE.PlaneGeometry(5, 3.4, 90, 64).rotateX(-Math.PI / 2).translate(0.42, 0, 0), p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot((x - 0.42) / 2.45, z / 1.65), n = Math.sin(x * 5.3 + z * 2.1) * Math.cos(z * 6.1 - x) * 0.5 + Math.sin(x * 17 + z * 13) * 0.25; p.setY(i, GROUND - 0.02 + n * 0.02 - Math.pow(clamp((r - 0.72) / 0.4), 1.6) * 0.75); const k = 0.75 + n * 0.4, near = clamp((Math.hypot(x, z) - 0.72) / 0.35); col.set([0.052 * k * (0.35 + 0.65 * near), 0.074 * k * (0.35 + 0.65 * near), 0.03 * k * (0.35 + 0.65 * near)], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    add(g, std({ vertexColors: true, roughness: 0.95 }), false);
    const blade = new THREE.PlaneGeometry(0.016, 0.12, 1, 2).translate(0, 0.055, 0), bp = blade.attributes.position; for (let i = 0; i < bp.count; i++) { const k = bp.getY(i) / 0.115; bp.setX(i, bp.getX(i) * (1 - k * 0.92)); bp.setZ(i, k * k * 0.035); } blade.computeVertexNormals();
    const total = 5200, grass = new THREE.InstancedMesh(blade, std({ color: 0xffffff, roughness: 0.75, side: THREE.DoubleSide }), total), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), color = new THREE.Color(); let k = 0;
    for (let tries = 0; k < total && tries < total * 4; tries++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.93, x = 0.42 + Math.cos(a) * r * 2.45, z = Math.sin(a) * r * 1.62; if (Math.hypot(x, z) < 0.78 || (Math.abs(x) < 0.3 && z > 0) || (Math.abs(x - 1.42) < 0.62 && Math.abs(z - 0.18) < 0.42)) continue; const s = 0.55 + rnd() * 0.95; e.set((rnd() - 0.5) * 0.5, rnd() * TAU, (rnd() - 0.5) * 0.5); m.compose(new THREE.Vector3(x, GROUND - 0.035 - Math.pow(clamp((r - 0.72) / 0.4), 1.6) * 0.75, z), q.setFromEuler(e), new THREE.Vector3(s, s, s)); grass.setMatrixAt(k, m); grass.setColorAt(k++, color.setHSL(0.2 + rnd() * 0.07, 0.36, 0.09 + rnd() * 0.12)); }
    grass.count = k; grass.receiveShadow = true; scene.add(grass); small.push(grass);
    // path and a low post-and-rail fence
    add(boxUV(merge(Array.from({ length: 5 }, (_, i) => cyl(0.15 - i * 0.008, 0.16, 0.04, 9, Math.sin(i * 1.7) * 0.05 + i * 0.03, GROUND - 0.005 - Math.max(0, i - 3) * 0.05, 1.12 + i * 0.13, 0, i, 0))), 1.4), stone, false);
    const fence = [], post = []; for (let i = 0; i <= 17; i++) { const a = -0.42 + (i / 17) * 4.0, x = 0.42 + Math.cos(a) * 2.12, z = -Math.sin(a) * 1.36; post.push([x, z]); fence.push(box(0.03, 0.27, 0.03, x, GROUND + 0.05, z)); } for (let i = 0; i < 17; i++) for (const y of [0.07, 0.15]) fence.push(bar([post[i][0], GROUND + y, post[i][1]], [post[i + 1][0], GROUND + y, post[i + 1][1]], 0.009, 5));
    small.push(add(merge(fence), trim));
  }

  /* ---------- the word, standing in the sea behind the island ---------- */
  const lit = { value: 0 }, beamOn = { value: 0 };
  const letters = document.createElement("canvas"); letters.width = 4096; letters.height = 1024;
  const wordMap = new THREE.CanvasTexture(letters); wordMap.anisotropy = 8;
  let ratio = 5, centre = 0.5, split = null;
  /** Paints the word. With `gap` the tower gets a space in the middle ("Solu|tions"), so it never hides a letter. */
  function paint(gap) {
    if (gap === split) return;
    split = gap;
    const g = letters.getContext("2d"), half = word.length >> 1, parts = gap ? [word.slice(0, half), word.slice(half)] : [word];
    g.resetTransform(); g.clearRect(0, 0, letters.width, letters.height); g.font = `700 400px ${font}`; g.letterSpacing = "-20px";
    const size = parts.map((t) => { const m = g.measureText(t); return { l: m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent }; });
    const space = gap ? 190 : 0, wide = size.reduce((n, m) => n + m.w, space * (parts.length - 1)), up = Math.max(...size.map((m) => m.a)), tall = up + Math.max(...size.map((m) => m.d));
    ratio = wide / tall; centre = gap ? (size[0].w + space / 2) / wide : 0.5;
    g.setTransform((letters.width - 16) / wide, 0, 0, (letters.height - 16) / tall, 8, 8); g.fillStyle = "#fff";
    let x = 0; parts.forEach((t, i) => { g.fillText(t, x + size[i].l, up); x += size[i].w + space; });
    wordMap.needsUpdate = true;
  }
  paint(true);
  const WORD_COLOR = `float x = abs(vUv.x - .5) * 2., k = on * (1. - smoothstep(reach - .22, reach, x));
        vec3 night = mix(vec3(.018,.046,.070), vec3(.042,.092,.128), vUv.y), warm = mix(vec3(.78,.36,.085), vec3(1.25,.80,.33), smoothstep(-.1, .9, vUv.y)) * (1.12 - .34 * x);`;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    alphaToCoverage: true, uniforms: { map: { value: wordMap }, reach: lit, on: beamOn },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D map; uniform float reach, on;
      void main(){ float a = texture2D(map, vUv).a; a = clamp((a - .5) / max(fwidth(a), .0001) + .5, 0., 1.); if (a < .05) discard;
        ${WORD_COLOR}
        gl_FragColor = vec4(mix(night, warm, k), a); }`,
  }));
  sign.position.z = -5; scene.add(sign);

  /* ---------- sea: a planar mirror broken up by moving wave normals, with foam round the rocks ---------- */
  const foam = document.createElement("canvas"); foam.width = foam.height = 256;
  { const g = foam.getContext("2d"); for (const [x, z, r] of stones) { const X = ((x + 4) / 9) * 256, Y = ((z + 4) / 8) * 256, R = (r + 0.3) * 30, k = g.createRadialGradient(X, Y, R * 0.35, X, Y, R); k.addColorStop(0, "rgba(255,255,255,.9)"); k.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = k; g.fillRect(X - R, Y - R, R * 2, R * 2); } }
  const water = new Water(new THREE.PlaneGeometry(140, 140), { textureWidth: 512, textureHeight: 512, waterNormals: waterN, sunDirection: new THREE.Vector3(-0.5, 0.42, -0.76).normalize(), sunColor: 0x6f94b8, waterColor: 0x03131c, distortionScale: 1.5 });
  water.rotation.x = -Math.PI / 2; water.position.z = -3; // reaches behind the camera on phones, where it stands further back
  const mat = water.material; mat.uniforms.size.value = 26; mat.uniforms.mirrorSampler.value.type = THREE.HalfFloatType;
  mat.uniforms.foamMap = { value: new THREE.CanvasTexture(foam) }; mat.uniforms.on = beamOn;
  const swap = (from, to) => { if (!mat.fragmentShader.includes(from)) throw new Error("water shader changed: " + from); mat.fragmentShader = mat.fragmentShader.replace(from, to); };
  swap("uniform float alpha;", "uniform float alpha; uniform float on; uniform sampler2D foamMap;");
  swap("noise.xzy * vec3( 1.5, 1.0, 1.5 )", "noise.xzy * vec3( .85, 1.0, .85 )");
  swap("float rf0 = 0.3;", "float rf0 = 0.09;");
  swap("vec3( 0.1 ) + reflectionSample * 0.9", "reflectionSample * 1.05");
  swap("vec3 outgoingLight = albedo;", `vec3 outgoingLight = albedo;
    vec2 fuv = vec2((worldPosition.x + 4.) / 9., 1. - (worldPosition.z + 4.) / 8.); float ring_ = (fuv.x > 0. && fuv.x < 1. && fuv.y > 0. && fuv.y < 1.) ? texture2D(foamMap, fuv).a : 0.;
    float lace = texture2D(normalSampler, worldPosition.xz * .55 + time * .02).r * .6 + texture2D(normalSampler, worldPosition.zx * 1.3 - time * .03).g * .4;
    float f_ = smoothstep(.42, .72, ring_ * (.55 + lace * .75 + .1 * sin(time * 1.3 + worldPosition.x * 2.))) * smoothstep(.3, .62, lace);
    outgoingLight = mix(outgoingLight, vec3(.10,.15,.18) + vec3(.16,.09,.035) * on, f_ * .8);`);
  scene.add(water);
  // Small things are left out of the mirror: the waves hide them anyway.
  camera.layers.enable(1);
  small.forEach((m) => m.layers.set(1));
  // Once the camera is calm the mirror is refreshed on every second frame.
  const mirror = water.onBeforeRender;
  let calm = false, odd = false;
  water.onBeforeRender = (...args) => { odd = !odd; if (calm && !odd) return; sign.visible = true; mirror.apply(water, args); sign.visible = false; }; // the wavy copy of the word exists only in the mirror

  /* ---------- frame: scene -> fog (half size) -> bloom -> tone mapping ---------- */
  const half = { type: THREE.HalfFloatType, depthBuffer: false };
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 }); target.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const fogTarget = new THREE.WebGLRenderTarget(4, 4, half), mixed = new THREE.WebGLRenderTarget(4, 4, half);
  const beamDir = new THREE.Vector3(1, 0, 0), inverseVP = new THREE.Matrix4();
  const fogMat = new THREE.ShaderMaterial({ vertexShader: SCREEN, fragmentShader: FOG, depthTest: false, depthWrite: false, uniforms: { tDepth: { value: target.depthTexture }, inverseVP: { value: inverseVP }, eye: { value: camera.position }, lamp: { value: LAMP }, beamDir: { value: beamDir }, on: beamOn, time: { value: 0 }, grain: { value: noiseVolume() } } });
  const mixMat = new THREE.ShaderMaterial({ vertexShader: SCREEN, fragmentShader: COMBINE, depthTest: false, depthWrite: false, uniforms: { tScene: { value: target.texture }, tFog: { value: fogTarget.texture } } });
  // The word seen by the visitor is drawn last, at the full resolution of the screen, so its edges stay smooth even when
  // the scene behind it runs at a lower resolution. It reads the scene's depth to stay behind the tower and the cottage.
  const depthSize = new THREE.Vector2();
  const crispWord = new THREE.Mesh(sign.geometry, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { map: { value: wordMap }, reach: lit, on: beamOn, tDepth: { value: target.depthTexture }, tFog: { value: fogTarget.texture }, depthSize: { value: depthSize } },
    vertexShader: `varying vec2 vUv; varying vec4 vClip; void main(){ vUv = uv; vClip = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = vClip; }`,
    fragmentShader: `varying vec2 vUv; varying vec4 vClip; uniform sampler2D map, tDepth, tFog; uniform vec2 depthSize; uniform float reach, on;
      void main(){ float a = clamp((texture2D(map, vUv).a - .5) * 1.25 + .5, 0., 1.); if (a <= .002) discard;
        vec3 ndc = vClip.xyz / vClip.w; vec2 at = ndc.xy * .5 + .5; float mine = ndc.z * .5 + .5 - .00002;
        vec2 cell = at * depthSize - .5, base = floor(cell), f = cell - base; float seen[4];
        for (int i = 0; i < 4; i++) { vec2 o = vec2(float(i - (i / 2) * 2), float(i / 2)); seen[i] = step(mine, texture2D(tDepth, (base + o + .5) / depthSize).x); }
        a *= mix(mix(seen[0], seen[1], f.x), mix(seen[2], seen[3], f.x), f.y);
        ${WORD_COLOR}
        vec4 fog = texture2D(tFog, at); gl_FragColor = vec4(mix(night, warm, k) * fog.a + fog.rgb, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  crispWord.frustumCulled = false; crispWord.matrixAutoUpdate = false;
  const front = new THREE.Scene(); front.add(crispWord);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fogMat), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false;
  const pass = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(quad, flat); };
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.72, 0.92), output = new OutputPass(); output.renderToScreen = true;

  let width = 0, height = 0, scale = 0, portrait = 0, stack = null, last = "";
  /**
   * `room` is used when the page stacks its text around the scene (phones, tablets): the free strip, in CSS pixels,
   * between the text above and the text below. The word goes at its top and the whole island fits under it.
   */
  function resize(w, h, pixelRatio, quality = 1, room = null) {
    const key = [w, h, pixelRatio, quality, room && room.top, room && room.bottom].join();
    if (key === last) return;
    last = key;
    width = w; height = h; scale = pixelRatio;
    renderer.setPixelRatio(pixelRatio); renderer.setSize(w, h, false);
    const W = Math.max(2, Math.floor(w * pixelRatio * quality)), Hh = Math.max(2, Math.floor(h * pixelRatio * quality)); // the scene; the screen itself keeps full resolution
    depthSize.set(W, Hh);
    target.setSize(W, Hh); mixed.setSize(W, Hh); fogTarget.setSize(Math.ceil(W * 0.4), Math.ceil(Hh * 0.4)); bloom.setSize(W >> 1, Hh >> 1);
    camera.aspect = w / h; portrait = clamp((1.35 - camera.aspect) / 0.8);
    camera.updateProjectionMatrix();
    // the word always spans the view, but never grows taller than the tower on very wide screens
    const perUnit = 2 * Math.tan((camera.fov * Math.PI) / 360); // view height per unit of distance
    paint(!room);
    if (room) {
      const wordW = Math.min(w * 0.9, h * 0.13 * ratio), wordH = wordW / ratio, dome = room.top + wordH + 4;
      const px = Math.max(Math.min((room.bottom - dome) / 6.75, w / 7.4), h * 0.026), far = h / (px * perUnit), eye = 1.9; // px: pixels per unit at the tower
      stack = { far, eye };
      camera.setViewOffset(w, h, 0, h / 2 - (6.3 - eye) * px - dome, w, h);
      const back = (far + 5) / far, wide = (wordW / px) * back;
      sign.scale.set(wide, wide / ratio, 1);
      sign.position.set(0, eye + (6.3 - eye + (4 + wordH / 2) / px) * back, sign.position.z);
    } else {
      stack = null;
      camera.clearViewOffset();
      const view = (lerp(18, 29, portrait) + 5) * perUnit * camera.aspect, wide = Math.min((view * 0.45) / Math.max(centre, 1 - centre), 19.5); // the longer half reaches 90% of the way to the edge
      sign.scale.set(wide, wide / ratio, 1);
      sign.position.set((0.5 - centre) * wide, 1.62 + wide / ratio / 2, sign.position.z);
    }
  }

  /** Draws the scene as it is `t` seconds after the start. */
  function render(t) {
    const on = easeOut(span(t, 0.7, 0.9)) * (t > 0.7 && t < 1.05 ? (Math.sin(t * 70) > 0 ? 1 : 0.35) : 1), idle = Math.max(0, t - INTRO);
    const pull = easeInOut(span(t, 0, 3)), far = stack ? stack.far : lerp(18, 29, portrait), aim = stack ? stack.eye : 2.95, eye = stack ? stack.eye : 2.35;
    const angle = -1.12 * (1 - easeInOut(span(t, 0.9, 3.8))) + 0.05 + Math.sin(idle * 0.28) * 0.09;
    camera.position.set(Math.sin(idle * 0.11) * 0.35 + (1 - pull) * 1.5, lerp(1.5, eye, pull), lerp(far * 0.68, far, pull)); camera.lookAt(0, lerp(3.5, aim, pull), 0); camera.updateMatrixWorld();
    beamDir.set(Math.cos(angle), -0.012, Math.sin(angle)).normalize(); beamOn.value = on; lit.value = easeInOut(span(t, 1.4, 2.9)) * 1.3;
    bulb.color.setRGB(26 * on + 0.02, 15 * on + 0.015, 5.6 * on + 0.01); lens.emissiveIntensity = 1.5 * on; lampLight.intensity = 15 * on; deckLight.intensity = 2.4 * on;
    calm = t > INTRO;
    mat.uniforms.time.value = 3 + t * 0.55; fogMat.uniforms.time.value = t;
    sign.visible = false;
    renderer.setRenderTarget(target); renderer.render(scene, camera);
    inverseVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
    pass(fogMat, fogTarget); pass(mixMat, mixed);
    bloom.render(renderer, null, mixed, 0, false); output.render(renderer, null, mixed, 0, false);
    sign.updateMatrixWorld(); crispWord.matrixWorld.copy(sign.matrixWorld); crispWord.matrixWorldAutoUpdate = false;
    renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(front, camera); renderer.autoClear = true;
  }

  // Get everything ready in small steps, so the page never freezes: textures, then shaders, then one tiny frame,
  // adding a few objects at a time.
  resize(96, 54, 1, 1);
  for (const map of [rockC, rockN, rockR, towerC, paintN, slateC, slateN, waterN, wordMap]) { renderer.initTexture(map); await breathe(); }
  renderer.setRenderTarget(target);
  await renderer.compileAsync(scene, camera);
  for (const m of [fogMat, mixMat]) { quad.material = m; await renderer.compileAsync(quad, flat); }
  await breathe();
  const parts = [];
  scene.traverse((o) => { if (o.isMesh) { parts.push(o); o.visible = false; } });
  for (let n = 0; n < parts.length; n += 3) {
    parts.slice(n, n + 3).forEach((o) => { o.visible = true; });
    renderer.setRenderTarget(target); renderer.render(scene, camera);
    await breathe();
  }
  renderer.shadowMap.needsUpdate = true;
  renderer.setRenderTarget(target); renderer.render(scene, camera); await breathe();
  pass(fogMat, fogTarget); await breathe();
  pass(mixMat, mixed); await breathe();
  bloom.render(renderer, null, mixed, 0, false); await breathe();
  output.render(renderer, null, mixed, 0, false); await breathe();
  render(0); await breathe();
  return {
    render, resize, gl: renderer.getContext(),
    /** Milliseconds one frame really takes, waiting for the graphics card to finish. */
    measure(t) {
      const gl = renderer.getContext(), pixel = new Uint8Array(4), done = () => { renderer.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); };
      render(t); done();
      const start = performance.now();
      render(t); done(); render(t); done();
      return (performance.now() - start) / 2;
    },
    dispose() {
      renderer.dispose();
      renderer.forceContextLoss(); // releases every texture and buffer at once
    },
  };
}
