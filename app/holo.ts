import * as THREE from 'three';
// ---------- hologram shapes (point clouds) ----------
type V = [number, number, number];
const R = (a: number, b: number) => a + Math.random() * (b - a);
const add3 = (p: V, c: V): V => [p[0] + c[0], p[1] + c[1], p[2] + c[2]];
const pts = (n: number, f: () => V) => Array.from({ length: Math.max(1, Math.round(n)) }, f);
const sBox = (sx: number, sy: number, sz: number, c: V, n: number) => { const A = [sy * sz, sy * sz, sx * sz, sx * sz, sx * sy, sx * sy], T = A.reduce((a, b) => a + b, 0); return pts(n, () => { let q = Math.random() * T, f = 0; while (f < 5 && q > A[f]) { q -= A[f]; f++; } const s = f % 2 ? 0.5 : -0.5, u = R(-0.5, 0.5), v = R(-0.5, 0.5); return add3(f < 2 ? [s * sx, u * sy, v * sz] : f < 4 ? [u * sx, s * sy, v * sz] : [u * sx, v * sy, s * sz], c); }); };
const sRing = (r: number, c: V, n: number, ax: 'x' | 'y' | 'z') => pts(n, () => { const a = R(0, 6.283), x = Math.cos(a) * r, y = Math.sin(a) * r; return add3(ax === 'z' ? [x, y, 0] : ax === 'y' ? [x, 0, y] : [0, x, y], c); });
const sBall = (r: number, c: V, n: number) => pts(n, () => { const u = R(-1, 1), a = R(0, 6.283), s = Math.sqrt(1 - u * u); return add3([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], c); });
const sLine = (a: V, b: V, n: number) => pts(n, () => { const t = Math.random(); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as V; });
const sCylX = (r: number, h: number, c: V, n: number) => pts(n, () => { const a = R(0, 6.283); return add3([R(-0.5, 0.5) * h, Math.cos(a) * r, Math.sin(a) * r], c); });
const sCylY = (r: number, h: number, c: V, n: number) => pts(n, () => { const a = R(0, 6.283); return add3([Math.cos(a) * r, R(-0.5, 0.5) * h, Math.sin(a) * r], c); });
const rotZ = (ps: V[], pv: V, a: number) => ps.map(p => { const x = p[0] - pv[0], y = p[1] - pv[1]; return [pv[0] + x * Math.cos(a) - y * Math.sin(a), pv[1] + x * Math.sin(a) + y * Math.cos(a), p[2]] as V; });
const pack = (parts: V[][], M: number) => { const all = parts.flat(), out = new Float32Array(M * 3); for (let i = 0; i < M; i++) out.set(i < all.length ? all[i] : all[Math.floor(Math.random() * all.length)], i * 3); return out; };
export const SHAPES = (M: number) => { const n = (f: number) => M * f; return [
  pack([sBox(3, 0.7, 1.3, [0, -0.25, 0], n(0.3)), sBox(1.5, 0.6, 1.1, [-0.15, 0.4, 0], n(0.15)), ...[[-1, -0.7, 0.75], [1, -0.7, 0.75], [-1, -0.7, -0.75], [1, -0.7, -0.75]].map(c => sRing(0.42, c as V, n(0.07), 'z')), sBall(0.12, [1.55, -0.2, 0.4], n(0.03)), sBall(0.12, [1.55, -0.2, -0.4], n(0.03)), sRing(0.9, [1.6, -0.1, 0], n(0.06), 'x'), sRing(1.3, [1.6, -0.1, 0], n(0.05), 'x'), sLine([-0.2, 0.7, 0], [-0.2, 1.4, 0], n(0.04))], M),
  pack([sCylX(0.7, 2.4, [0, 0, 0], n(0.4)), sBall(0.7, [1.2, 0, 0], n(0.1)), sBall(0.7, [-1.2, 0, 0], n(0.1)), sRing(1.1, [0, 0, 0], n(0.1), 'x'), ...Array.from({ length: 6 }, (_, i) => sBall(0.18, [Math.cos(i) * 2.2, Math.sin(i * 1.7) * 1.2, Math.sin(i) * 1.2], n(0.04)))], M),
  pack([sCylY(0.8, 1.7, [-2.2, 0, 0], n(0.22)), sRing(0.8, [-2.2, -0.3, 0], n(0.05), 'y'), sBox(1.4, 1.2, 1, [0, 0, 0], n(0.2)), ...[-0.45, -0.15, 0.15, 0.45].map(x => sLine([x, -0.6, 0], [x, 0.6, 0], n(0.03))), sLine([-1.5, 0, 0], [-0.7, 0, 0], n(0.04)), sLine([0.7, 0, 0], [1.7, 0, 0], n(0.04)), sBall(0.5, [2.2, -0.3, 0], n(0.12)), sLine([2.2, 0.2, 0], [2.2, 0.95, 0], n(0.03)), sRing(0.55, [0, -1.5, 0], n(0.1), 'z'), sLine([0, -0.6, 0], [0, -0.95, 0], n(0.02))], M),
  pack([rotZ(sBox(3, 0.1, 1.8, [0.3, -0.2, 0], n(0.28)), [0.3, -0.2, 0], 0.4), ...[-0.6, 0, 0.6].map(z => rotZ(sLine([-1.2, -0.2, z], [1.8, -0.2, z], n(0.04)), [0.3, -0.2, 0], 0.4)), sBall(0.55, [-2, 1.5, 0], n(0.18)), ...Array.from({ length: 8 }, (_, i) => { const a = i * 0.785; return sLine([-2 + Math.cos(a) * 0.8, 1.5 + Math.sin(a) * 0.8, 0], [-2 + Math.cos(a) * 1.25, 1.5 + Math.sin(a) * 1.25, 0], n(0.012)); }), sBox(1.1, 1.1, 1.1, [2.2, -1, 0], n(0.14)), sRing(0.35, [2.2, -1, 0.56], n(0.05), 'z')], M),
  pack([sBox(0.9, 0.35, 0.9, [0, 0, 0], n(0.14)), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([x, z]) => [sLine([0, 0, 0], [x * 1.5, 0, z * 1.5], n(0.04)), sRing(0.75, [x * 1.5, 0.15, z * 1.5], n(0.1), 'y')]), sRing(1.6, [0, -1.6, 0], n(0.12), 'y'), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.047; return sLine([0, 0, 0], [Math.cos(a) * 1.6, -1.6, Math.sin(a) * 1.6], n(0.02)); })], M),
]; };


// ---------- hologram models (built from primitives, shader = fresnel rim + scanlines + reveal) ----------
export type Kind = 'car' | 'nano' | 'brine' | 'solar' | 'drone';
export type Uni = { uColor: { value: THREE.Color }; uTime: { value: number }; uReveal: { value: number }; uBase: { value: number }; uHeight: { value: number }; uAlpha: { value: number } };
export type Model = { group: THREE.Group; parts: Record<string, THREE.Group>; uni: Uni; update: (t: number, ex: number) => void; h0: number; hh: number };
const VS = `varying vec3 vN; varying vec3 vV; varying vec3 vW; void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vW = wp.xyz; vN = normalize(normalMatrix*normal); vec4 mv = viewMatrix*wp; vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`;
const FS = `uniform vec3 uColor; uniform float uTime,uReveal,uBase,uHeight,uAlpha; varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main(){ float h=(vW.y-uBase)/uHeight; if(uReveal<0.999&&h>uReveal) discard; float f=pow(1.0-abs(dot(normalize(vN),normalize(vV))),2.2); float sc=0.7+0.3*sin(vW.y*38.0-uTime*3.0); float edge=smoothstep(0.04,0.0,uReveal-h)*step(uReveal,0.995); float fl=0.94+0.06*sin(uTime*47.0);
 vec3 col=uColor*(0.25+f*1.1)+vec3(0.6,1.0,1.0)*edge*1.2; gl_FragColor=vec4(col*sc*fl,(0.06+f*0.5+edge*0.8)*uAlpha); }`;
const VSL = `varying vec3 vW; void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vW = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }`;
const FSL = `uniform vec3 uColor; uniform float uTime,uReveal,uBase,uHeight,uAlpha; varying vec3 vW; void main(){ float h=(vW.y-uBase)/uHeight; if(uReveal<0.999&&h>uReveal) discard; float fl=0.92+0.08*sin(uTime*40.0+vW.y*6.0); gl_FragColor=vec4(uColor*1.25*fl,0.8*uAlpha); }`;
const mats = (uni: Uni, color?: THREE.Color) => {
  const u = { ...uni, ...(color ? { uColor: { value: color } } : {}) }, base = { uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  return { f: new THREE.ShaderMaterial({ ...base, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide }), l: new THREE.ShaderMaterial({ ...base, vertexShader: VSL, fragmentShader: FSL }) };
};
type MS = ReturnType<typeof mats>;
export function buildModel(kind: Kind, color: number): Model {
  const uni: Uni = { uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uReveal: { value: 1 }, uBase: { value: 0 }, uHeight: { value: 4 }, uAlpha: { value: 1 } };
  const root = new THREE.Group(), parts: Record<string, THREE.Group> = {}, dirs: Record<string, THREE.Vector3> = {};
  const std = mats(uni), amber = mats(uni, new THREE.Color(0xffb23e)), cyan = mats(uni, new THREE.Color(0x6fe8ff)), red = mats(uni, new THREE.Color(0xff6f8f));
  const part = (n: string, d: V, parent: THREE.Object3D = root) => { const g = new THREE.Group(); parent.add(g); parts[n] = g; dirs[n] = new THREE.Vector3(...d); return g; };
  const shape = (g: THREE.Object3D, geo: THREE.BufferGeometry, p: V = [0, 0, 0], rot: V = [0, 0, 0], m: MS = std) => { const o = new THREE.Group(); o.position.set(...p); o.rotation.set(...rot); o.add(new THREE.Mesh(geo, m.f), new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), m.l)); g.add(o); return o; };
  const line = (g: THREE.Object3D, pts: V[], m: MS = std) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(q => new THREE.Vector3(...q))), m.l); g.add(l); return l; };
  const flow = (path: V[], n: number, col: number) => { const pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const mt = new THREE.PointsMaterial({ size: 0.13, color: col, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), pt = new THREE.Points(g, mt); root.add(pt);
    return { pt, step: (t: number) => { for (let i = 0; i < n; i++) { const s = ((t * 0.22 + i / n) % 1) * (path.length - 1), k = Math.min(path.length - 2, Math.floor(s)), f = s - k; for (let c = 0; c < 3; c++) pos[i * 3 + c] = path[k][c] + (path[k + 1][c] - path[k][c]) * f; } g.attributes.position.needsUpdate = true; } }; };
  let tick: (t: number, ex: number) => void = () => {};
  if (kind === 'car') {
    shape(part('chassis', [0, -1, 0]), new THREE.BoxGeometry(3.2, 0.4, 1.5), [0, -0.2, 0]);
    shape(part('cabin', [0, 1.2, 0]), new THREE.BoxGeometry(1.6, 0.5, 1.2), [-0.3, 0.25, 0]);
    shape(part('arduino', [0, 2.3, 0]), new THREE.BoxGeometry(0.9, 0.07, 0.6), [0.3, 0.12, 0], [0, 0, 0], amber);
    const sen = part('sensor', [1.8, 0.3, 0]); shape(sen, new THREE.BoxGeometry(0.2, 0.2, 0.55), [1.7, -0.12, 0], [0, 0, 0], cyan);
    const beams = [0, 1, 2].map(() => line(sen, [[1.8, -0.12, 0], [1.8, -0.12, 0]], cyan)), wheels: THREE.Object3D[] = [];
    ([[1, 1], [1, -1], [-1, 1], [-1, -1]] as [number, number][]).forEach(([x, z], i) => { const w = part('wheel' + i, [x * 0.9, -0.7, z * 1.3]), o = new THREE.Group(), spin = new THREE.Group(); o.position.set(x * 1.0, -0.55, z * 0.85); o.rotation.x = Math.PI / 2; o.add(spin); w.add(o); shape(spin, new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18)); wheels.push(spin); });
    tick = (t, ex) => { const x = Math.sin(t * 0.5) * (1 - ex); root.position.x = x; wheels.forEach(w => (w.rotation.y = -x / 0.42)); beams.forEach((b, i) => { const len = 1.4 + Math.sin(t * 3 + i * 1.3) * 0.5, a = (i - 1) * 0.35; b.geometry.setFromPoints([new THREE.Vector3(1.8, -0.12, 0), new THREE.Vector3(1.8 + Math.cos(a) * len, -0.12, Math.sin(a) * len * 0.8)]); }); };
  } else if (kind === 'nano') {
    shape(part('vessel', [0, -1.8, 0]), new THREE.CylinderGeometry(1.5, 1.5, 7, 28, 1, true), [0.2, 0, 0], [0, 0, Math.PI / 2], red);
    const tg = shape(part('target', [1.4, 1.2, 0]), new THREE.IcosahedronGeometry(0.8, 1), [3.6, 0, 0], [0, 0, 0], amber), rob = new THREE.Group(); root.add(rob);
    const b = part('body', [0, 1.1, 0], rob); shape(b, new THREE.CylinderGeometry(0.34, 0.34, 1.1, 16), [0, 0, 0], [0, 0, Math.PI / 2]); shape(b, new THREE.SphereGeometry(0.34, 14, 10), [0.55, 0, 0]); shape(b, new THREE.SphereGeometry(0.34, 14, 10), [-0.55, 0, 0]);
    shape(part('payload', [0, 0.1, 0.9], rob), new THREE.SphereGeometry(0.2, 12, 8), [0.1, 0, 0], [0, 0, 0], amber);
    shape(part('control', [-0.6, -1, 0], rob), new THREE.BoxGeometry(0.28, 0.2, 0.2), [-0.35, 0, 0], [0, 0, 0], cyan);
    shape(part('fins', [0.9, -0.2, 0], rob), new THREE.TorusGeometry(0.5, 0.025, 6, 28), [0.25, 0, 0], [0, Math.PI / 2, 0]);
    tick = (t, ex) => { const s = (t * 0.12) % 1; rob.position.x = (-3 + 5.4 * s) * (1 - ex); rob.scale.setScalar(1 + ex * 1.7); tg.scale.setScalar(1 + Math.sin(t * 4) * 0.07 + (s > 0.85 ? 0.12 : 0)); };
  } else if (kind === 'brine') {
    shape(part('tank', [-1.2, 0.6, 0]), new THREE.CylinderGeometry(0.8, 0.8, 1.9, 24), [-2.6, 0, 0], [0, 0, 0], amber);
    const mem = part('membrane', [0, 1.2, 0]); shape(mem, new THREE.CylinderGeometry(0.55, 0.55, 2.4, 24), [0, 0, 0], [0, 0, Math.PI / 2]); [-0.6, -0.2, 0.2, 0.6].forEach(x => shape(mem, new THREE.CylinderGeometry(0.5, 0.5, 0.04, 20), [x, 0, 0], [0, 0, Math.PI / 2], cyan));
    const erd = part('erd', [0, -1.4, 0]); shape(erd, new THREE.CylinderGeometry(0.4, 0.4, 0.5, 18), [0, -1.5, 0], [0, 0, 0], amber); shape(erd, new THREE.TorusGeometry(0.55, 0.04, 8, 28), [0, -1.5, 0], [Math.PI / 2, 0, 0], amber);
    shape(part('esp32', [0, 2, 0]), new THREE.BoxGeometry(0.8, 0.06, 0.5), [0, 1.5, 0], [0, 0, 0], cyan);
    const fre = part('fresh', [1.4, 0.6, 0]); shape(fre, new THREE.SphereGeometry(0.45, 16, 12), [2.7, -0.2, 0], [0, 0, 0], cyan); shape(fre, new THREE.ConeGeometry(0.34, 0.7, 14), [2.7, 0.5, 0], [0, 0, 0], cyan);
    const pip = part('pipes', [0, -0.5, 0.8]); shape(pip, new THREE.CylinderGeometry(0.06, 0.06, 1.3, 8), [-1.5, 0, 0], [0, 0, Math.PI / 2]); shape(pip, new THREE.CylinderGeometry(0.06, 0.06, 1.2, 8), [1.65, 0, 0], [0, 0, Math.PI / 2]);
    const fa = flow([[-2, 0, 0], [-1.2, 0, 0], [1.2, 0, 0], [2.5, -0.2, 0]], 34, 0x6fe8ff), fb = flow([[0.1, -0.55, 0], [0.1, -1.5, 0], [-2.6, -1.5, 0], [-2.6, -0.95, 0]], 16, 0xffb23e);
    tick = (t, ex) => { fa.step(t); fb.step(t); const on = ex < 0.2 && uni.uReveal.value > 0.98; fa.pt.visible = fb.pt.visible = on; };
  } else if (kind === 'solar') {
    shape(part('frame', [0, -1, 0]), new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8), [-1.2, -0.8, 0]);
    const pp = part('panel', [0, 1.4, 0]), pv = new THREE.Group(); pv.position.set(-1.2, 0.2, 0); pp.add(pv); shape(pv, new THREE.BoxGeometry(3, 0.08, 1.8));
    [-0.6, 0, 0.6].forEach(z => line(pv, [[-1.5, 0.05, z], [1.5, 0.05, z]])); [-1.1, -0.5, 0.1, 0.7, 1.3].forEach(x => line(pv, [[x, 0.05, -0.9], [x, 0.05, 0.9]]));
    shape(part('monitor', [-0.8, -1.5, 0.6]), new THREE.BoxGeometry(0.6, 0.45, 0.35), [-2.6, -1.3, 0], [0, 0, 0], cyan);
    const coo = part('cooling', [1, -1, 0]); shape(coo, new THREE.BoxGeometry(1.4, 1.2, 1.2), [2.3, -1.1, 0]); const ice = shape(coo, new THREE.BoxGeometry(0.95, 0.8, 0.8), [2.3, -1.1, 0], [0, 0, 0], cyan);
    const sun = new THREE.Group(), rays = new THREE.Group(); root.add(sun); sun.add(rays); shape(sun, new THREE.SphereGeometry(0.45, 14, 10), [0, 0, 0], [0, 0, 0], amber); for (let i = 0; i < 8; i++) { const a = i * 0.785; line(rays, [[Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0], [Math.cos(a), Math.sin(a), 0]], amber); }
    tick = (t) => { const a = (t * 0.25) % Math.PI; sun.position.set(-Math.cos(a) * 3.2, Math.sin(a) * 1.8 + 0.9, -0.9); rays.rotation.z = t; pv.rotation.z = -Math.cos(a) * 0.55; ice.scale.setScalar(1 + Math.sin(t * 3) * 0.03); };
  } else {
    const fly = new THREE.Group(); root.add(fly);
    shape(part('body', [0, 1.4, 0], fly), new THREE.BoxGeometry(0.9, 0.28, 0.9), [0, 0, 0], [0, 0, 0], amber);
    const arms = part('arms', [0, 0.4, 0], fly); shape(arms, new THREE.BoxGeometry(3.2, 0.08, 0.12), [0, 0, 0], [0, Math.PI / 4, 0]); shape(arms, new THREE.BoxGeometry(3.2, 0.08, 0.12), [0, 0, 0], [0, -Math.PI / 4, 0]);
    const rot = part('rotors', [0, 1.5, 0], fly), rs: THREE.Object3D[] = []; const cs: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    cs.forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x * 1.13, 0.12, z * 1.13); rot.add(g); shape(g, new THREE.CylinderGeometry(0.12, 0.12, 0.2, 10)); rs.push(shape(g, new THREE.CylinderGeometry(0.62, 0.62, 0.02, 24), [0, 0.15, 0], [0, 0, 0], cyan)); });
    const legs = part('legs', [0, -1.2, 0], fly); cs.forEach(([x, z]) => shape(legs, new THREE.BoxGeometry(0.04, 0.5, 0.04), [x * 0.5, -0.3, z * 0.5]));
    shape(part('scan', [0, -0.3, 0], fly), new THREE.ConeGeometry(1.4, 2.3, 24, 1, true), [0, -1.35, 0], [0, 0, 0], cyan);
    const gnd = part('ground', [0, -0.4, 0]); for (let i = -4; i <= 4; i++) { line(gnd, [[i * 0.6, -2.6, -2.4], [i * 0.6, -2.6, 2.4]]); line(gnd, [[-2.4, -2.6, i * 0.6], [2.4, -2.6, i * 0.6]]); }
    const tgt = shape(root, new THREE.TorusGeometry(0.22, 0.03, 6, 20), [1.4, -2.55, 0.6], [Math.PI / 2, 0, 0], red);
    tick = (t, ex) => { const k = 1 - ex, dx = Math.cos(t * 0.4) * 0.8 * k, dz = Math.sin(t * 0.4) * 0.8 * k; fly.position.set(dx, Math.sin(t * 1.5) * 0.06, dz); rs.forEach(r => (r.rotation.y = t * 30)); const near = Math.hypot(dx - 1.4, dz - 0.6) < 0.75; tgt.scale.setScalar(1 + (near ? 0.6 + Math.sin(t * 12) * 0.2 : 0)); };
  }
  const update = (t: number, ex: number) => { uni.uTime.value = t; Object.keys(parts).forEach(k => parts[k].position.copy(dirs[k]).multiplyScalar(ex * 1.8)); tick(t, ex); };
  update(0, 0); const bb = new THREE.Box3().setFromObject(root);
  return { group: root, parts, uni, update, h0: bb.min.y, hh: Math.max(1, bb.max.y - bb.min.y) };
}
