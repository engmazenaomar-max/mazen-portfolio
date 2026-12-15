'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { projects, statusText, type Status } from '../lib/projects';
import ProjectVisual from './ProjectVisual';
import ov from '../content/overrides.json';
const PM = (ov as unknown as { projectMeta?: Record<string, { status?: Status; video?: string; images?: string[] }> }).projectMeta || {};
const CHAP = [0, 0.2, 0.4, 0.6, 0.88, 1], CHAP_L = { en: ['Start', 'Idea', 'Tools', 'Projects', 'Goal', 'Contact'], ar: ['البداية', 'الفكرة', 'الأدوات', 'المشاريع', 'الهدف', 'التواصل'] };

type Lang = 'en' | 'ar';
const AMBER = 0xffb23e, TEAL = 0x2de2c8, INDIGO = 0x8b9bff;
const RANGES: [number, number][] = [[0, 0.11], [0.13, 0.29], [0.33, 0.47], [0.5, 0.6], [0.855, 0.93], [0.95, 1.02]];
const TX: Record<Lang, { k: string; h: string; s: string }[]> = {
  en: [
    { k: 'WELCOME', h: 'Mazen Ahmed Omar', s: 'Mechatronics engineer in the making. Scroll to travel.' },
    { k: 'THE IDEA', h: 'Where machines meet intelligence', s: 'Mechanics, electronics and software, woven into one discipline.' },
    { k: 'TOOLBOX', h: 'Tools of the trade', s: 'Languages, platforms and design tools orbiting around the work.' },
    { k: 'PROJECTS', h: 'Things I design and build', s: 'Fly past five projects. Tap a card to open it.' },
    { k: 'NEXT STEP', h: 'Looking for an internship', s: 'Mechatronics, robotics, automation and embedded systems.' },
    { k: 'CONTACT', h: 'Let’s build something together', s: 'Say hello, book a call, or head back to the site.' },
  ],
  ar: [
    { k: 'أهلًا بك', h: 'مازن أحمد عمر', s: 'مهندس ميكاترونكس تحت التكوين. اسحب لتبدأ الرحلة.' },
    { k: 'الفكرة', h: 'حيث تلتقي الآلة بالذكاء', s: 'ميكانيكا وإلكترونيات وبرمجة في تخصص واحد.' },
    { k: 'الأدوات', h: 'أدوات الصنعة', s: 'لغات ومنصات وأدوات تصميم تدور حول الشغل.' },
    { k: 'المشاريع', h: 'حاجات بصممها وبنفذها', s: 'عدّي على خمس مشاريع. اضغط على أي كارت لتفتحه.' },
    { k: 'الخطوة الجاية', h: 'بدوّر على تدريب هندسي', s: 'ميكاترونكس وروبوتات وأتمتة وأنظمة مدمجة.' },
    { k: 'التواصل', h: 'تعالى نبني حاجة سوا', s: 'ابعتلي رسالة أو احجز مكالمة أو ارجع للموقع.' },
  ],
};
const SKILLS = ['Python', 'C++', 'MATLAB', 'SolidWorks', 'AutoCAD', 'Arduino', 'PLC', 'Sensors', 'Robotics', 'Embedded', 'AI / ML', 'Mechatronics'];
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const glow = (c: number, k = 2.2) => new THREE.Color(c).multiplyScalar(k);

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
const SHAPES = (M: number) => { const n = (f: number) => M * f; return [
  pack([sBox(3, 0.7, 1.3, [0, -0.25, 0], n(0.3)), sBox(1.5, 0.6, 1.1, [-0.15, 0.4, 0], n(0.15)), ...[[-1, -0.7, 0.75], [1, -0.7, 0.75], [-1, -0.7, -0.75], [1, -0.7, -0.75]].map(c => sRing(0.42, c as V, n(0.07), 'z')), sBall(0.12, [1.55, -0.2, 0.4], n(0.03)), sBall(0.12, [1.55, -0.2, -0.4], n(0.03)), sRing(0.9, [1.6, -0.1, 0], n(0.06), 'x'), sRing(1.3, [1.6, -0.1, 0], n(0.05), 'x'), sLine([-0.2, 0.7, 0], [-0.2, 1.4, 0], n(0.04))], M),
  pack([sCylX(0.7, 2.4, [0, 0, 0], n(0.4)), sBall(0.7, [1.2, 0, 0], n(0.1)), sBall(0.7, [-1.2, 0, 0], n(0.1)), sRing(1.1, [0, 0, 0], n(0.1), 'x'), ...Array.from({ length: 6 }, (_, i) => sBall(0.18, [Math.cos(i) * 2.2, Math.sin(i * 1.7) * 1.2, Math.sin(i) * 1.2], n(0.04)))], M),
  pack([sCylY(0.8, 1.7, [-2.2, 0, 0], n(0.22)), sRing(0.8, [-2.2, -0.3, 0], n(0.05), 'y'), sBox(1.4, 1.2, 1, [0, 0, 0], n(0.2)), ...[-0.45, -0.15, 0.15, 0.45].map(x => sLine([x, -0.6, 0], [x, 0.6, 0], n(0.03))), sLine([-1.5, 0, 0], [-0.7, 0, 0], n(0.04)), sLine([0.7, 0, 0], [1.7, 0, 0], n(0.04)), sBall(0.5, [2.2, -0.3, 0], n(0.12)), sLine([2.2, 0.2, 0], [2.2, 0.95, 0], n(0.03)), sRing(0.55, [0, -1.5, 0], n(0.1), 'z'), sLine([0, -0.6, 0], [0, -0.95, 0], n(0.02))], M),
  pack([rotZ(sBox(3, 0.1, 1.8, [0.3, -0.2, 0], n(0.28)), [0.3, -0.2, 0], 0.4), ...[-0.6, 0, 0.6].map(z => rotZ(sLine([-1.2, -0.2, z], [1.8, -0.2, z], n(0.04)), [0.3, -0.2, 0], 0.4)), sBall(0.55, [-2, 1.5, 0], n(0.18)), ...Array.from({ length: 8 }, (_, i) => { const a = i * 0.785; return sLine([-2 + Math.cos(a) * 0.8, 1.5 + Math.sin(a) * 0.8, 0], [-2 + Math.cos(a) * 1.25, 1.5 + Math.sin(a) * 1.25, 0], n(0.012)); }), sBox(1.1, 1.1, 1.1, [2.2, -1, 0], n(0.14)), sRing(0.35, [2.2, -1, 0.56], n(0.05), 'z')], M),
  pack([sBox(0.9, 0.35, 0.9, [0, 0, 0], n(0.14)), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([x, z]) => [sLine([0, 0, 0], [x * 1.5, 0, z * 1.5], n(0.04)), sRing(0.75, [x * 1.5, 0.15, z * 1.5], n(0.1), 'y')]), sRing(1.6, [0, -1.6, 0], n(0.12), 'y'), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.047; return sLine([0, 0, 0], [Math.cos(a) * 1.6, -1.6, Math.sin(a) * 1.6], n(0.02)); })], M),
]; };
// ---------- gentle generative ambient: pads + bell notes + reverb ----------
function ambient(ac: AudioContext) {
  const master = ac.createGain(); master.gain.value = 0; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
  const len = ac.sampleRate * 3, ir = ac.createBuffer(2, len, ac.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
  const verb = ac.createConvolver(); verb.buffer = ir; const wet = ac.createGain(); wet.gain.value = 0.55; verb.connect(wet); wet.connect(master);
  const dry = ac.createGain(); dry.gain.value = 0.7; dry.connect(master);
  const padLp = ac.createBiquadFilter(); padLp.type = 'lowpass'; padLp.frequency.value = 900; padLp.connect(dry); padLp.connect(verb);
  const CH = [[110, 164.81, 220, 261.63, 329.63], [87.31, 130.81, 174.61, 220, 261.63], [130.81, 196, 261.63, 329.63, 392], [98, 146.83, 196, 246.94, 293.66]], PENT = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const bell = (f: number, v = 0.09) => { const t = ac.currentTime; [[f, 1], [f * 2.01, 0.18]].forEach(([fr, a]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + 3); o.connect(g); g.connect(dry); g.connect(verb); o.start(t); o.stop(t + 3.1); }); };
  const pad = (fs: number[]) => { const t = ac.currentTime; fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (i - 2) * 5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 3); g.gain.linearRampToValueAtTime(0.0001, t + 9.5); o.connect(g); g.connect(padLp); o.start(t); o.stop(t + 9.6); }); };
  let ci = 0, last = -1; pad(CH[0]);
  const t1 = window.setInterval(() => { ci = (ci + 1) % 4; pad(CH[ci]); }, 8000);
  const t2 = window.setInterval(() => { if (Math.random() < 0.6) { let k = Math.floor(Math.random() * PENT.length); if (k === last) k = (k + 2) % PENT.length; last = k; bell(PENT[k]); } }, 1100);
  return { master, stop: () => { clearInterval(t1); clearInterval(t2); }, arp: () => [0, 2, 4].forEach((k, i) => window.setTimeout(() => bell(PENT[(k + ci) % PENT.length], 0.1), i * 180)) };
}

export default function Journey({ lang, origin, email, calendly, onClose }: { lang: Lang; origin: { x: number; y: number }; email: string; calendly: string; onClose: () => void }) {
  const mount = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null), panels = useRef<(HTMLDivElement | null)[]>([]), bar = useRef<HTMLDivElement>(null), hint = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState(false); const ar = lang === 'ar', t = TX[lang];
  const [low, setLow] = useState(false), [snd, setSnd] = useState(false), [focus, setFocus] = useState(-1);
  const applyQ = useRef<(l: boolean) => void>(() => {}), goTo = useRef<(p: number) => void>(() => {}), dots = useRef<(HTMLButtonElement | null)[]>([]);
  const au = useRef<{ ac: AudioContext; master: GainNode; stop: () => void; arp: () => void } | null>(null);
  useEffect(() => { if (snd && focus >= 0) au.current?.arp(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  const toggleSound = async () => {
    if (!au.current) { const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext, ac = new AC(); au.current = { ac, ...ambient(ac) }; }
    const a = au.current!, on = !snd; await a.ac.resume(); a.master.gain.cancelScheduledValues(a.ac.currentTime); a.master.gain.linearRampToValueAtTime(on ? 0.6 : 0, a.ac.currentTime + (on ? 2.5 : 0.5)); setSnd(on);
  };
  const isLite = typeof matchMedia !== 'undefined' && matchMedia('(max-width:800px), (pointer:coarse)').matches;
  useEffect(() => {
    document.body.style.overflow = 'hidden'; document.documentElement.classList.add('in-journey'); const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; addEventListener('keydown', esc);
    const restore = () => { document.body.style.overflow = ''; document.documentElement.classList.remove('in-journey'); removeEventListener('keydown', esc); };
    const el = mount.current!; let W = innerWidth, H = innerHeight;
    const lite = matchMedia('(max-width:800px), (pointer:coarse)').matches, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let r: THREE.WebGLRenderer; try { r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { setErr(true); return restore; }
    let dpr = Math.min(devicePixelRatio, 2); r.setPixelRatio(dpr); r.setSize(W, H); r.setClearColor(0x05080f); el.appendChild(r.domElement);
    const sc = new THREE.Scene(); sc.fog = new THREE.FogExp2(0x05080f, 0.017);
    const cam = new THREE.PerspectiveCamera(60, W / H, 0.1, 400);
    const curve = new THREE.CatmullRomCurve3([[0, 0.2, 30], [0, 0.2, 10], [3, 1, -12], [-4, -0.5, -34], [3, 1.5, -58], [-3, 0, -84], [0, 0.5, -110], [0, 0.3, -130]].map(a => new THREE.Vector3(...a)));
    const at = (u: number) => curve.getPointAt(Math.min(Math.max(u, 0), 1));
    // stars
    const N = lite ? 450 : 2600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pal = [new THREE.Color(AMBER), new THREE.Color(TEAL), new THREE.Color(INDIGO), new THREE.Color(0xffffff)];
    for (let i = 0; i < N; i++) { const c = at(Math.random()), a = Math.random() * 6.283, rad = 4 + Math.random() * 40; pos.set([c.x + Math.cos(a) * rad, c.y + Math.sin(a) * rad * 0.7, c.z + (Math.random() - 0.5) * 6], i * 3); const k = pal[Math.floor(Math.random() * 4)]; col.set([k.r, k.g, k.b], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const starMat = new THREE.PointsMaterial({ size: lite ? 0.25 : 0.18, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), stars = new THREE.Points(sg, starMat); sc.add(stars);
    const tp = new Float32Array(500 * 6); for (let i = 0; i < 500; i++) { tp.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2] + 14], i * 6); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); const tm = new THREE.LineBasicMaterial({ color: 0x9ff7ee, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }); if (!lite) sc.add(new THREE.LineSegments(tg, tm));
    const routeMat = new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 0.3 }); sc.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(500)), routeMat));
    // core: three rings = mechanics, electronics, software
    const core = new THREE.Group(); const cp = at(0.19); core.position.set(cp.x + 3.6, cp.y + 0.3, cp.z); sc.add(core);
    core.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), new THREE.MeshBasicMaterial({ color: glow(TEAL, 2.4) })));
    core.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), new THREE.MeshBasicMaterial({ color: TEAL, wireframe: true, transparent: true, opacity: 0.5 })));
    const rings = [AMBER, TEAL, INDIGO].map((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.8 + i * 0.5, 0.035, 8, 90), new THREE.MeshBasicMaterial({ color: glow(c) })); m.rotation.set(i * 1.05, i * 0.6, 0); core.add(m); return m; });
    // skills helix
    const labels: THREE.Sprite[] = [];
    const SK = lite ? SKILLS.slice(0, 8) : SKILLS; SK.forEach((s, i) => { const c = at(0.33 + 0.14 * (i / SK.length)), a = i * 2.4, acc = [AMBER, TEAL, INDIGO][i % 3];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(256, 64, g => { g.font = '700 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = hex(acc); g.shadowBlur = 14; g.fillStyle = '#fff'; g.fillText(s, 128, 34); }), transparent: true, depthWrite: false }));
      sp.scale.set(3.2, 0.8, 1); sp.position.set(c.x + Math.cos(a) * 3.2, c.y + Math.sin(a) * 2.2, c.z); sc.add(sp); labels.push(sp);
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: glow(acc) })); d.position.copy(sp.position).add(new THREE.Vector3(0, -0.55, 0)); sc.add(d); sp.userData = { c, a, d }; });
    // project cards
    const cards: THREE.Mesh[] = []; const accents = [AMBER, INDIGO, TEAL, AMBER, INDIGO];
    projects.forEach((p, i) => { const d = p[lang], acc = accents[i % 5], u = 0.6 + i * 0.055, c = at(u), side = i % 2 ? 1 : -1;
      const map = tex(512, 640, g => { const gr = g.createLinearGradient(0, 0, 512, 640); gr.addColorStop(0, '#0f2236'); gr.addColorStop(1, '#070d16'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640); g.strokeStyle = hex(acc); g.lineWidth = 6; g.strokeRect(10, 10, 492, 620);
        g.fillStyle = hex(acc); g.fillRect(40, 56, 70, 6); g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = ar ? 'right' : 'left'; const x = ar ? 472 : 40;
        g.font = '600 26px monospace'; g.fillText('0' + (i + 1) + ' / 05', x, 110); g.font = '800 50px sans-serif'; g.fillStyle = '#fff';
        let line = '', y = 190; d.title.split(' ').forEach(w => { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > 430 && line) { g.fillText(line, x, y); line = w; y += 60; } else line = test; }); g.fillText(line, x, y);
        g.font = '500 26px sans-serif'; g.fillStyle = '#9fb2c4'; g.fillText(d.type, x, 470); g.fillStyle = hex(acc); g.font = '700 26px sans-serif'; g.fillText(statusText[p.status][lang], x, 560); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4), new THREE.MeshBasicMaterial({ map, transparent: true, color: 0xc8c8c8 })); m.position.set(c.x + side * 3.1, c.y + 0.2 + Math.sin(i) * 0.4, c.z); m.rotation.y = -side * 0.45; m.userData = { slug: p.slug, y: m.position.y, i }; sc.add(m); cards.push(m);
      const h = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 4.3), new THREE.MeshBasicMaterial({ color: glow(acc, 1.0), transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false })); h.position.z = -0.05; if (!lite) m.add(h); });
    // portal + Mezo
    const end = at(1), tanE = curve.getTangentAt(1), pc = end.clone().addScaledVector(tanE, 12); const portal = new THREE.Group(); portal.position.copy(pc); sc.add(portal);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(4, 0.08, 10, 120), new THREE.MeshBasicMaterial({ color: glow(TEAL, 2.6) })), ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.04, 8, 120), new THREE.MeshBasicMaterial({ color: glow(AMBER) }));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.9, 48), new THREE.MeshBasicMaterial({ color: glow(TEAL, 1.2), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })); portal.add(ring1, ring2, disc);
    const mezo = new THREE.Group(); mezo.position.set(end.x - 2.1, end.y - 1.15, end.z - 4); sc.add(mezo);
    const ld = new THREE.TextureLoader(), mp = (n: string, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 2.6), new THREE.MeshBasicMaterial({ map: ld.load(`/mezo/${n}.webp`), transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.renderOrder = z; m.position.z = z * 0.001; mezo.add(m); return m; };
    mp('legL', 1); mp('legR', 1); mp('torso', 2); const headA = mp('head-happy', 3), headB = mp('head-excited', 3); headB.visible = false;
    // route pulses
    const pulses = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: glow(TEAL, 3) })); sc.add(m); return m; });
    // project hologram: particles that shatter and re-form into each project's shape
    const M = lite ? 1800 : 5200, SH = SHAPES(M), hp = new Float32Array(M * 3), hv = new Float32Array(M * 3); for (let i = 0; i < M * 3; i++) hp[i] = (Math.random() - 0.5) * 12;
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3));
    const hMat = new THREE.PointsMaterial({ size: lite ? 0.1 : 0.045, color: AMBER, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
    const holo = new THREE.Group(); const hpts = new THREE.Points(hg, hMat); hpts.renderOrder = 10; holo.add(hpts); holo.visible = false; sc.add(holo);
    const baseM = new THREE.MeshBasicMaterial({ color: glow(TEAL, 2), transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }), beamM = new THREE.MeshBasicMaterial({ color: glow(TEAL, 1.5), transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false });
    const base = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.78, 64), baseM); base.rotation.x = -Math.PI / 2; base.position.y = -2.1; const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 0.5, 4.2, 40, 1, true), beamM); beam.position.y = -0.05; holo.add(base, beam); base.renderOrder = 9; beam.renderOrder = 9;
    let hShape = 0, hFree = 0, hAlpha = 0;
    // post
    let comp: EffectComposer | null = null; if (!lite) { comp = new EffectComposer(r); comp.addPass(new RenderPass(sc, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.4, 0.92)); comp.addPass(new OutputPass()); }
    // interaction
    let lowQ = false; applyQ.current = (l: boolean) => { lowQ = l; dpr = l ? 1 : Math.min(devicePixelRatio, 2); r.setPixelRatio(dpr); comp?.setPixelRatio(dpr); stars.geometry.setDrawRange(0, l ? Math.floor(N / 3) : N); onResize(); };
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); const mouse = { x: 0, y: 0, tx: 0, ty: 0 }; let hover: THREE.Object3D | null = null, down = { x: 0, y: 0 };
    const sce = scroller.current!; let max = 1; const calc = () => { max = sce.scrollHeight - sce.clientHeight; }; calc(); setTimeout(calc, 150); goTo.current = (v: number) => sce.scrollTo({ top: v * max, behavior: reduce ? 'auto' : 'smooth' });
    const pick = (e: PointerEvent) => { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(cards)[0]; return h ? h.object : null; };
    const onMove = (e: PointerEvent) => { mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = (e.clientY / innerHeight - 0.5) * 2; hover = pick(e); sce.style.cursor = hover ? 'pointer' : 'default'; };
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) { const o = pick(e); if (o) { restore(); location.href = `/projects/${o.userData.slug}`; } } };
    sce.addEventListener('pointermove', onMove); sce.addEventListener('pointerdown', onDown); sce.addEventListener('pointerup', onUp);
    const onResize = () => { W = innerWidth; H = innerHeight; r.setSize(W, H); comp?.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); calc(); }; addEventListener('resize', onResize);
    // loop
    let p = 0, warp = reduce ? 0 : 1, raf = 0, ema = 0.016, slow = 0, lastF = -2, velS = 0; const tc = new THREE.Color(), tc2 = new THREE.Color(), tealC = new THREE.Color(TEAL), whiteC = new THREE.Color(0xffffff); const clock = new THREE.Clock(); const look = new THREE.Vector3();
    const loop = () => {
      raf = requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
      ema = ema * 0.9 + dt * 0.1; slow = time > 1.5 && ema > 0.03 ? slow + dt : 0; if (slow > 1.5 && dpr > 1) { dpr = Math.max(1, dpr * 0.75); r.setPixelRatio(dpr); comp?.setPixelRatio(dpr); onResize(); slow = 0; ema = 0.016; }
      const target = max > 0 ? sce.scrollTop / max : 0; p += (target - p) * (reduce ? 0.3 : lite ? 0.14 : 0.06); velS += (Math.abs(target - p) - velS) * 0.1;
      warp = Math.max(0, warp - dt / 2.6); const w = warp * warp; tm.opacity = w * 0.55;
      const u = Math.min(p / 0.985, 1), c = at(u), tg2 = curve.getTangentAt(u); mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
      cam.position.set(c.x + mouse.x * 0.7, c.y - mouse.y * 0.45 + Math.sin(time * 0.6) * 0.05, c.z); look.copy(c).addScaledVector(tg2, 12); look.x += mouse.x * 1.2; look.y -= mouse.y * 0.8; cam.lookAt(look); cam.rotateZ(-mouse.x * 0.04); cam.fov = 60 + w * 55 + Math.min(14, velS * 260); cam.updateProjectionMatrix();
      core.rotation.y += dt * 0.3; rings.forEach((m, i) => { m.rotation.x += dt * (0.4 + i * 0.25); m.rotation.y += dt * (0.3 - i * 0.1); });
      labels.forEach(s => { const { c: cc, a: aa, d: dd } = s.userData as { c: THREE.Vector3; a: number; d: THREE.Object3D }, ang = aa + time * 0.35; s.position.set(cc.x + Math.cos(ang) * 3.2, cc.y + Math.sin(ang) * 2.2, cc.z); dd.position.set(s.position.x, s.position.y - 0.55, s.position.z); });
      pulses.forEach((m, i) => m.position.copy(at((time * 0.04 + i / 3) % 1)));
      cards.forEach(m => { const hv = hover === m ? 1.08 : 1, s = m.scale.x + (hv - m.scale.x) * 0.12; m.scale.setScalar(s); m.position.y = m.userData.y + Math.sin(time * 0.9 + m.userData.i) * 0.12; });
      ring1.rotation.z += dt * 0.25; ring2.rotation.z -= dt * 0.18; (disc.material as THREE.MeshBasicMaterial).opacity = 0.1 + Math.sin(time * 2) * 0.04;
      mezo.rotation.y = Math.atan2(cam.position.x - mezo.position.x, cam.position.z - mezo.position.z); const arrived = p > 0.94; mezo.position.y = end.y - 1.15 + (arrived ? Math.abs(Math.sin(time * 2.4)) * 0.3 : Math.sin(time * 2) * 0.03); headA.visible = !arrived; headB.visible = arrived; headA.rotation.z = headB.rotation.z = Math.sin(time * 2) * 0.05;
      const f = cards.findIndex((_, i) => Math.abs(u - (0.6 + i * 0.055)) < 0.03); if (f !== lastF) { lastF = f; setFocus(f); }
      if (f >= 0) tc.set(accents[f % 5]); starMat.color.lerp(f >= 0 ? tc : whiteC, 0.06); routeMat.color.lerp(f >= 0 ? tc : tealC, 0.06);
      const inZone = u > 0.55 && u < 0.87, nearIdx = Math.max(0, Math.min(4, Math.round((u - 0.6) / 0.055)));
      if (inZone && nearIdx !== hShape) { hShape = nearIdx; hFree = 0.32; for (let i = 0; i < M; i++) { const a = Math.random() * 6.283, z = Math.random() * 2 - 1, sq = Math.sqrt(1 - z * z), k = 3 + Math.random() * 6; hv[i * 3] += sq * Math.cos(a) * k; hv[i * 3 + 1] += z * k; hv[i * 3 + 2] += sq * Math.sin(a) * k; } }
      hAlpha += ((inZone ? 1 : 0) - hAlpha) * Math.min(1, dt * 3); holo.visible = hAlpha > 0.02;
      cards.forEach(m => { const mt = m.material as THREE.MeshBasicMaterial; mt.opacity += ((inZone && m.userData.i !== hShape ? 0.45 : 1) - mt.opacity) * 0.1; });
      if (holo.visible) {
        hMat.opacity = hAlpha * (lite ? 0.6 : 0.4); baseM.opacity = hAlpha * 0.3 * (0.7 + 0.3 * Math.sin(time * 3)); beamM.opacity = hAlpha * 0.04; tc2.set(accents[hShape % 5]); hMat.color.lerp(tc2, 0.08);
        holo.position.copy(c).addScaledVector(tg2, 15); holo.position.y += 0.4; holo.rotation.y += dt * 0.5; holo.scale.setScalar(lite ? 1 : 1.25);
        hFree = Math.max(0, hFree - dt); const sp = hFree > 0 ? 0 : 22, damp = hFree > 0 ? Math.pow(0.2, dt) : Math.pow(0.03, dt), tgt = SH[hShape];
        for (let i = 0; i < M * 3; i++) { hv[i] += (tgt[i] - hp[i]) * sp * dt; hv[i] *= damp; hp[i] += hv[i] * dt; }
        hg.attributes.position.needsUpdate = true;
      }
      let act = 0; RANGES.forEach(([a0], i) => { if (p >= a0 - 0.02) act = i; }); dots.current.forEach((d, i) => d && d.classList.toggle('on', i === act));
      RANGES.forEach(([a, b], i) => { const e = panels.current[i]; if (!e) return; const f = Math.max(0, Math.min(1, Math.min((p - a) / 0.025, (b - p) / 0.025))); e.style.opacity = String(f); e.style.transform = `translateY(${(1 - f) * 24}px)`; e.style.pointerEvents = f > 0.5 ? 'auto' : 'none'; });
      if (bar.current) bar.current.style.transform = `scaleY(${p})`; if (hint.current) hint.current.style.opacity = p < 0.02 ? '1' : '0';
      comp && !lowQ ? comp.render() : r.render(sc, cam);
    };
    loop();
    return () => { cancelAnimationFrame(raf); au.current?.stop(); au.current?.ac.close().catch(() => {}); au.current = null; restore(); removeEventListener('resize', onResize); sce.removeEventListener('pointermove', onMove); sce.removeEventListener('pointerdown', onDown); sce.removeEventListener('pointerup', onUp);
      sc.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mt = m.material as THREE.Material | undefined; if (mt) mt.dispose(); }); comp?.dispose(); r.dispose(); r.domElement.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
  const book = calendly || `mailto:${email}?subject=${encodeURIComponent('Call request')}`;
  return <div className="j-overlay" dir={ar ? 'rtl' : 'ltr'} role="dialog" aria-modal="true" aria-label={ar ? 'الرحلة ثلاثية الأبعاد' : '3D journey'} style={{ ['--cx' as string]: origin.x + 'px', ['--cy' as string]: origin.y + 'px' }}>
    <div className="j-canvas" ref={mount} />
    <div className="j-scroll" ref={scroller}><div style={{ height: isLite ? '600vh' : '900vh' }} /></div>
    <div className="j-ui">
      <div className="j-top"><span>MAZEN <i>/ {ar ? 'الرحلة' : 'JOURNEY'}</i></span><div className="j-tools"><button onClick={toggleSound} aria-pressed={snd}>{snd ? '🔊' : '🔇'} {ar ? 'الصوت' : 'Sound'}</button><button onClick={() => { const n = !low; setLow(n); applyQ.current(n); }}>{ar ? 'الجودة: ' : 'Quality: '}{low ? (ar ? 'منخفضة' : 'Low') : (ar ? 'عالية' : 'High')}</button><button onClick={onClose} aria-label={ar ? 'خروج' : 'Exit'}>{ar ? 'خروج ✕' : 'Exit ✕'}</button></div></div>
      {t.map((x, i) => <div key={i} ref={e => { panels.current[i] = e; }} className={`j-panel j-p${i}`}><small>{x.k}</small><h2>{x.h}</h2><p>{x.s}</p>
        {i === 5 && <div className="j-cta"><a href={`mailto:${email}`}>{ar ? 'ابعت إيميل' : 'Send an email'}</a><a href={book} target={calendly ? '_blank' : undefined} rel="noreferrer">{ar ? 'احجز مكالمة' : 'Book a call'}</a><button onClick={onClose}>{ar ? 'ارجع للموقع' : 'Back to site'}</button></div>}</div>)}
      <div className="j-rail"><div ref={bar} /></div><nav className="j-chap" aria-label={ar ? 'الفصول' : 'Chapters'}>{CHAP.map((c, i) => <button key={i} ref={e => { dots.current[i] = e; }} onClick={() => goTo.current(c)}><i /><span>{CHAP_L[lang][i]}</span></button>)}</nav>
      {focus >= 0 && (() => { const fp = projects[focus], m = PM[fp.slug] || {}, img = m.images?.[0], yt = m.video?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/); return <div className={`j-peek ${focus % 2 ? 'l' : 'r'}`} key={fp.slug}><div className="j-peek-media">{img ? <img src={img} alt={fp[lang].title} /> : yt ? <><img src={`https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`} alt="" /><span className="j-play">▶</span></> : <ProjectVisual kind={fp.visual} />}</div><div className="j-peek-body"><small>{statusText[m.status || fp.status][lang]}</small><h3>{fp[lang].title}</h3><p>{fp[lang].summary}</p><div className="j-tags">{fp.tags.map(x => <span key={x}>{x}</span>)}</div><a href={`/projects/${fp.slug}`}>{ar ? 'افتح المشروع' : 'Open project'} →</a></div></div>; })()}
      <div className="j-hint" ref={hint}><span />{ar ? 'اسحب لتحت' : 'Scroll'}</div>
    </div>
    {err && <div className="j-err"><p>{ar ? 'جهازك مش بيدعم العرض ثلاثي الأبعاد (WebGL).' : 'Your device does not support WebGL, so the 3D journey is unavailable.'}</p><button onClick={onClose}>{ar ? 'رجوع' : 'Back'}</button></div>}
  </div>;
}
