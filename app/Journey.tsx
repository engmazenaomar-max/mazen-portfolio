'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { projects, statusText, type Status } from '../lib/projects';
import ProjectVisual from './ProjectVisual';
import ov from '../content/overrides.json';
import { SHAPES, buildModel, type Kind, type Model } from './holo';
import { ambient } from './ambient';
import JourneyStory from './JourneyStory';

type Lang = 'en' | 'ar';
const AMBER = 0xffb23e, TEAL = 0x2de2c8, INDIGO = 0x8b9bff, KINDS: Kind[] = ['car', 'nano', 'brine', 'solar', 'drone'], ACC = [AMBER, INDIGO, TEAL, AMBER, INDIGO];
const PM = (ov as unknown as { projectMeta?: Record<string, { status?: Status; video?: string; images?: string[] }> }).projectMeta || {};
// timeline: 0..P0 intro scenes, then 5 blocks (travel TRAV + dwell DW), then finale
const TRAV = 0.04, DW = 0.08, P0 = 0.3, UV = [0.59, 0.645, 0.7, 0.755, 0.81];
const trS = (i: number) => P0 + i * (TRAV + DW), dwS = (i: number) => trS(i) + TRAV, dwE = (i: number) => dwS(i) + DW;
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const uOf = (p: number) => { const e = P0 + 5 * (TRAV + DW); if (p <= P0) return (p / P0) * 0.55; if (p >= e) return UV[4] + (1 - UV[4]) * ((p - e) / (1 - e)); const k = Math.floor((p - P0) / (TRAV + DW)), l = p - trS(k), prev = k === 0 ? 0.55 : UV[k - 1]; return l < TRAV ? prev + (UV[k] - prev) * ss(0, 1, l / TRAV) : UV[k]; };
const RANGES: [number, number][] = [[0, 0.07], [0.08, 0.16], [0.18, 0.26], [0.27, 0.32], [0.905, 0.955], [0.965, 1.02]];
const CHAP_P = [0, 0.11, 0.22, dwS(0), dwS(1), dwS(2), dwS(3), dwS(4), 0.93, 1], THRESH = [0, 0.08, 0.18, trS(0), trS(1), trS(2), trS(3), trS(4), 0.905, 0.96];
const CHAP_L = { en: ['Start', 'Idea', 'Tools', 'Arduino car', 'Nanorobot', 'Green Brine', 'SolarLoop', 'Rescue drone', 'Goal', 'Contact'], ar: ['البداية', 'الفكرة', 'الأدوات', 'سيارة Arduino', 'النانوروبوت', 'Green Brine', 'SolarLoop', 'درون الإنقاذ', 'الهدف', 'التواصل'] };
const MEZO = { en: ['Welcome aboard! Let’s explore Mazen’s world.', 'Mechanics, electronics, software… all in one.', 'These are the tools Mazen works with.', 'Project one: the Arduino car! Keep scrolling to peek inside.', 'A nanorobot simulation in MATLAB.', 'Smart desalination with zero liquid discharge.', 'Solar power plus cooling for fresh produce.', 'A search-and-rescue drone concept.', 'Mazen is looking for an internship.', 'Say hi to Mazen!'],
  ar: ['أهلًا بيك! تعالى نستكشف عالم مازن.', 'ميكانيكا وإلكترونيات وبرمجة في تخصص واحد.', 'دي الأدوات اللي مازن بيشتغل بيها.', 'المشروع الأول: سيارة Arduino! كمّل سكرول وشوف جواها.', 'محاكاة نانوروبوت بـ MATLAB.', 'تحلية ذكية بتصريف سائل صفري.', 'طاقة شمسية مع تبريد للمحاصيل.', 'تصور درون بحث وإنقاذ.', 'مازن بيدوّر على تدريب هندسي.', 'سلّم على مازن!'] }, MEZO_F = ['happy', 'curious', 'excited', 'excited', 'curious', 'happy', 'excited', 'determined', 'determined', 'playful'];
const TX: Record<Lang, { k: string; h: string; s: string }[]> = {
  en: [{ k: 'WELCOME', h: 'Mazen Ahmed Omar', s: 'Mechatronics engineer in the making. Scroll to travel.' }, { k: 'THE IDEA', h: 'Where machines meet intelligence', s: 'Mechanics, electronics and software, woven into one discipline.' }, { k: 'TOOLBOX', h: 'Tools of the trade', s: 'Languages, platforms and design tools orbiting around the work.' }, { k: 'PROJECTS', h: 'Things I design and build', s: 'Five projects. Scroll inside each one to take it apart.' }, { k: 'NEXT STEP', h: 'Looking for an internship', s: 'Mechatronics, robotics, automation and embedded systems.' }, { k: 'CONTACT', h: 'Let’s build something together', s: 'Say hello, book a call, or head back to the site.' }],
  ar: [{ k: 'أهلًا بك', h: 'مازن أحمد عمر', s: 'مهندس ميكاترونكس تحت التكوين. اسحب لتبدأ الرحلة.' }, { k: 'الفكرة', h: 'حيث تلتقي الآلة بالذكاء', s: 'ميكانيكا وإلكترونيات وبرمجة في تخصص واحد.' }, { k: 'الأدوات', h: 'أدوات الصنعة', s: 'لغات ومنصات وأدوات تصميم تدور حول الشغل.' }, { k: 'المشاريع', h: 'حاجات بصممها وبنفذها', s: 'خمس مشاريع. اسكرول جوه كل واحد وفكّكه.' }, { k: 'الخطوة الجاية', h: 'بدوّر على تدريب هندسي', s: 'ميكاترونكس وروبوتات وأتمتة وأنظمة مدمجة.' }, { k: 'التواصل', h: 'تعالى نبني حاجة سوا', s: 'ابعتلي رسالة أو احجز مكالمة أو ارجع للموقع.' }],
};
const SKILLS = ['Python', 'C++', 'MATLAB', 'SolidWorks', 'AutoCAD', 'Arduino', 'PLC', 'Sensors', 'Robotics', 'Embedded', 'AI / ML', 'Mechatronics'];
type Hot = { part: string; t: [string, string]; d: [string, string] };
const HOT: Record<Kind, Hot[]> = {
  car: [{ part: 'arduino', t: ['Arduino controller', 'متحكم Arduino'], d: ['The brain of the car: it runs the control logic behind autonomous movement and navigation.', 'عقل السيارة: بينفّذ منطق التحكم المسؤول عن الحركة والملاحة الذاتية.'] }, { part: 'sensor', t: ['Sensing', 'الاستشعار'], d: ['Illustrative: the car senses its surroundings so it can navigate on its own.', 'توضيحي: السيارة بتستشعر اللي حواليها عشان تتحرك لوحدها.'] }, { part: 'wheel0', t: ['Drive system', 'نظام الحركة'], d: ['The wheels are driven by the controller to move the car.', 'العجلات بيحركها المتحكم عشان السيارة تتحرك.'] }],
  nano: [{ part: 'payload', t: ['Payload (concept)', 'الحمولة (تصور)'], d: ['Stands for the drug payload in the simulated delivery scenario.', 'بتمثل حمولة الدواء في سيناريو التوصيل المحاكى.'] }, { part: 'control', t: ['Control (simulated)', 'التحكم (محاكاة)'], d: ['Simulated intelligent control steering the nanorobot toward its target in MATLAB.', 'تحكم ذكي محاكى بيوجّه النانوروبوت نحو هدفه في MATLAB.'] }, { part: 'target', t: ['Target (simulated)', 'الهدف (محاكاة)'], d: ['The place the nanorobot is meant to reach in the simulation.', 'المكان اللي المفروض النانوروبوت يوصله في المحاكاة.'] }],
  brine: [{ part: 'membrane', t: ['RO membrane', 'غشاء التناضح العكسي'], d: ['Reverse osmosis separates fresh water from the saline feed.', 'التناضح العكسي بيفصل المياه العذبة عن المياه المالحة.'] }, { part: 'erd', t: ['Energy recovery device (ERD)', 'جهاز استعادة الطاقة (ERD)'], d: ['Recovers pressure energy from the brine to cut energy use.', 'بيسترد طاقة الضغط من المحلول المركّز عشان يقلل استهلاك الطاقة.'] }, { part: 'esp32', t: ['ESP32 + Blynk', 'ESP32 مع Blynk'], d: ['A microcontroller that sends plant data to the Blynk app for IoT monitoring.', 'متحكم بيبعت بيانات المحطة لتطبيق Blynk للمراقبة.'] }, { part: 'tank', t: ['Brine and ZLD', 'المحلول المركّز و ZLD'], d: ['The design aims at zero liquid discharge (ZLD).', 'التصميم يستهدف التصريف السائل الصفري (ZLD).'] }],
  solar: [{ part: 'panel', t: ['PV panel', 'اللوح الشمسي'], d: ['Generates the electricity that powers the system.', 'بيولّد الكهرباء اللي بتشغّل المنظومة.'] }, { part: 'monitor', t: ['Monitoring', 'المراقبة'], d: ['Tracks how the solar PV system performs.', 'بيتابع أداء منظومة الألواح الشمسية.'] }, { part: 'cooling', t: ['Solar-powered cooling', 'التبريد بالطاقة الشمسية'], d: ['Keeps fresh produce cool so it lasts longer.', 'بيحافظ على برودة المحاصيل الطازجة عشان تعيش أكتر.'] }],
  drone: [{ part: 'body', t: ['Pixhawk flight controller', 'متحكم الطيران Pixhawk'], d: ['The flight controller that stabilises and flies the quadcopter.', 'متحكم الطيران اللي بيثبّت الكوادكوبتر ويطيّره.'] }, { part: 'scan', t: ['Search missions', 'مهام البحث'], d: ['Missions are scripted with DroneKit (Python) for search and rescue.', 'المهام بتتبرمج بـ DroneKit (بايثون) للبحث والإنقاذ.'] }, { part: 'rotors', t: ['Rotors and frame', 'المراوح والهيكل'], d: ['Four rotors on a cross frame give the quadcopter its lift.', 'أربع مراوح على هيكل متقاطع بتدّي الكوادكوبتر رفعه.'] }],
};
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0'), glow = (c: number, k = 2.2) => new THREE.Color(c).multiplyScalar(k);
const FXS = { uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uCA: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'uniform sampler2D tDiffuse; uniform float uTime,uCA; varying vec2 vUv; void main(){ vec2 d=vUv-0.5; float r=dot(d,d); vec2 off=d*uCA*(1.0+r*3.0); vec3 col=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b); col*=1.0-smoothstep(0.2,0.9,r*1.7)*0.5; float g=fract(sin(dot(vUv*vec2(1920.0,1080.0)+uTime,vec2(12.9898,78.233)))*43758.5453); col+=(g-0.5)*0.03; gl_FragColor=vec4(col,1.0); }' };

export default function Journey({ lang, origin, email, calendly, onClose }: { lang: Lang; origin: { x: number; y: number; at?: number }; email: string; calendly: string; onClose: () => void }) {
  const mount = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null), panels = useRef<(HTMLDivElement | null)[]>([]), bar = useRef<HTMLDivElement>(null), hint = useRef<HTMLDivElement>(null), peek = useRef<HTMLDivElement>(null);
  const dots = useRef<(HTMLButtonElement | null)[]>([]), hotEls = useRef<(HTMLButtonElement | null)[]>([]), au = useRef<{ ac: AudioContext; master: GainNode; stop: () => void; arp: () => void; whoosh: () => void; tick: () => void } | null>(null);
  const applyQ = useRef<(l: boolean) => void>(() => {}), goTo = useRef<(p: number) => void>(() => {}), shot = useRef<() => void>(() => {}), xrStart = useRef<(m: 'vr' | 'ar') => void>(() => {}), tourRef = useRef(false), tourToggle = useRef<() => void>(() => {});
  const ar = lang === 'ar', t = TX[lang];
  const isLite = typeof matchMedia !== 'undefined' && matchMedia('(max-width:800px), (pointer:coarse)').matches;
  const [mode, setMode] = useState<'3d' | 'story'>(() => typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency || 8) <= 2 || ((navigator as unknown as { deviceMemory?: number }).deviceMemory || 8) <= 1) ? 'story' : '3d');
  const spdRef = useRef(2), [spd, setSpd] = useState(2), [low, setLow] = useState(false), [snd, setSnd] = useState(false), [vol, setVol] = useState(0.7), [tour, setTour] = useState(false), [focus, setFocus] = useState(-1), [chap, setChap] = useState(0), [hot, setHot] = useState<{ k: Kind; i: number } | null>(null), [xr, setXr] = useState({ vr: false, ar: false }), [toast, setToast] = useState('');
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2000); };
  const toggleSound = async () => {
    if (!au.current) { const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext, ac = new AC(); au.current = { ac, ...ambient(ac) }; }
    const a = au.current!, on = !snd; await a.ac.resume(); a.master.gain.cancelScheduledValues(a.ac.currentTime); a.master.gain.linearRampToValueAtTime(on ? 0.7 * vol : 0, a.ac.currentTime + (on ? 2.5 : 0.5)); setSnd(on);
  };
  useEffect(() => { const a = au.current; if (a && snd) { a.master.gain.cancelScheduledValues(a.ac.currentTime); a.master.gain.linearRampToValueAtTime(0.7 * vol, a.ac.currentTime + 0.2); } }, [vol, snd]);
  useEffect(() => { if (snd && focus >= 0) au.current?.arp(); setHot(null); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);
  useEffect(() => { if (snd) au.current?.whoosh(); try { history.replaceState(null, '', location.pathname + location.search + '#j-' + chap); } catch {} // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chap]);
  useEffect(() => { const n = navigator as unknown as { xr?: { isSessionSupported: (m: string) => Promise<boolean> } }; if (n.xr) { n.xr.isSessionSupported('immersive-vr').then(v => setXr(x => ({ ...x, vr: v }))).catch(() => {}); n.xr.isSessionSupported('immersive-ar').then(v => setXr(x => ({ ...x, ar: v }))).catch(() => {}); } }, []);

  useEffect(() => {
    if (mode !== '3d') return;
    document.body.style.overflow = 'hidden'; document.documentElement.classList.add('in-journey');
    let p = 0, key: (e: KeyboardEvent) => void = () => {}; const restore = () => { document.body.style.overflow = ''; document.documentElement.classList.remove('in-journey'); removeEventListener('keydown', key); try { history.replaceState(null, '', location.pathname + location.search); } catch {} };
    const el = mount.current!; let W = innerWidth, H = innerHeight;
    const lite = matchMedia('(max-width:800px), (pointer:coarse)').matches, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let r: THREE.WebGLRenderer; try { r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { setMode('story'); return restore; }
    let dpr = Math.min(devicePixelRatio, 2); r.setPixelRatio(dpr); r.setSize(W, H); const bg = new THREE.Color(0x05080f); r.setClearColor(bg); r.xr.enabled = true; el.appendChild(r.domElement);
    const sc = new THREE.Scene(); sc.fog = new THREE.FogExp2(0x05080f, 0.013); const cam = new THREE.PerspectiveCamera(60, W / H, 0.1, 400);
    const curve = new THREE.CatmullRomCurve3([[0, 0.2, 30], [0, 0.2, 10], [3, 1, -12], [-4, -0.5, -34], [3, 1.5, -58], [-3, 0, -84], [0, 0.5, -110], [0, 0.3, -130]].map(a => new THREE.Vector3(...(a as [number, number, number]))));
    const at = (u: number) => curve.getPointAt(Math.min(Math.max(u, 0), 1)), bloomObj = (o: THREE.Object3D) => o.traverse(x => x.layers.enable(1));
    // stars
    const N = lite ? 450 : 2600, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), pal = [new THREE.Color(AMBER), new THREE.Color(TEAL), new THREE.Color(INDIGO), new THREE.Color(0xffffff)];
    for (let i = 0; i < N; i++) { const c = at(Math.random()), a = Math.random() * 6.283, rad = 4 + Math.random() * 40; pos.set([c.x + Math.cos(a) * rad, c.y + Math.sin(a) * rad * 0.7, c.z + (Math.random() - 0.5) * 6], i * 3); const k = pal[Math.floor(Math.random() * 4)]; col.set([k.r, k.g, k.b], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const starMat = new THREE.PointsMaterial({ size: lite ? 0.25 : 0.18, vertexColors: true, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), stars = new THREE.Points(sg, starMat); sc.add(stars); bloomObj(stars);
    const tp = new Float32Array(500 * 6); for (let i = 0; i < 500; i++) tp.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2] + 14], i * 6);
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); const tm = new THREE.LineBasicMaterial({ color: 0x9ff7ee, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }); if (!lite) { const tl = new THREE.LineSegments(tg, tm); sc.add(tl); bloomObj(tl); }
    const routeMat = new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: 0.3 }), route = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(500)), routeMat); sc.add(route); bloomObj(route);
    // core
    const core = new THREE.Group(), cp = at(0.19); core.position.set(cp.x + 3.6, cp.y + 0.3, cp.z); sc.add(core);
    core.add(new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), new THREE.MeshBasicMaterial({ color: glow(TEAL, 2.4) })), new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), new THREE.MeshBasicMaterial({ color: TEAL, wireframe: true, transparent: true, opacity: 0.5 })));
    const rings = [AMBER, TEAL, INDIGO].map((c, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.8 + i * 0.5, 0.035, 8, 90), new THREE.MeshBasicMaterial({ color: glow(c) })); m.rotation.set(i * 1.05, i * 0.6, 0); core.add(m); return m; }); bloomObj(core);
    // skills
    const labels: THREE.Sprite[] = [], SK = lite ? SKILLS.slice(0, 8) : SKILLS;
    SK.forEach((s, i) => { const c = at(0.33 + 0.14 * (i / SK.length)), a = i * 2.4, acc = [AMBER, TEAL, INDIGO][i % 3];
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(256, 64, g => { g.font = '700 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 128, 34); }), transparent: true, depthWrite: false }));
      sp.scale.set(3.2, 0.8, 1); sc.add(sp); labels.push(sp); const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: glow(acc) })); sc.add(d); bloomObj(d); sp.userData = { c, a, d }; });
    // cards
    const cards: THREE.Mesh[] = [];
    projects.forEach((p0, i) => { const d = p0[lang], acc = ACC[i % 5], c = at(UV[i] + 0.012), side = i % 2 ? 1 : -1;
      const map = tex(512, 640, g => { const gr = g.createLinearGradient(0, 0, 512, 640); gr.addColorStop(0, '#12293f'); gr.addColorStop(1, '#0a1522'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640); g.strokeStyle = hex(acc); g.lineWidth = 6; g.strokeRect(10, 10, 492, 620);
        g.fillStyle = hex(acc); g.fillRect(40, 56, 70, 6); g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = ar ? 'right' : 'left'; const x = ar ? 472 : 40;
        g.font = '600 26px monospace'; g.fillText('0' + (i + 1) + ' / 05', x, 110); g.font = '800 50px sans-serif'; g.fillStyle = '#ffffff';
        let line = '', y = 190; d.title.split(' ').forEach(w => { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > 430 && line) { g.fillText(line, x, y); line = w; y += 60; } else line = test; }); g.fillText(line, x, y);
        g.font = '500 26px sans-serif'; g.fillStyle = '#b8c8d8'; g.fillText(d.type, x, 470); g.fillStyle = hex(acc); g.font = '700 26px sans-serif'; g.fillText(statusText[p0.status][lang], x, 560); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4), new THREE.MeshBasicMaterial({ map, transparent: true })); m.position.set(c.x + side * 3.1, c.y + 0.2 + Math.sin(i) * 0.4, c.z); m.rotation.y = -side * 0.45; m.userData = { slug: p0.slug, y: m.position.y, i }; sc.add(m); cards.push(m);
      if (!lite) { const h = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 4.3), new THREE.MeshBasicMaterial({ color: glow(acc, 1.0), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })); h.position.z = -0.05; m.add(h); } });
    // portal + Mezo
    const end = at(1), tanE = curve.getTangentAt(1), pc = end.clone().addScaledVector(tanE, 12), portal = new THREE.Group(); portal.position.copy(pc); sc.add(portal);
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(4, 0.08, 10, 120), new THREE.MeshBasicMaterial({ color: glow(TEAL, 2.6) })), ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.7, 0.04, 8, 120), new THREE.MeshBasicMaterial({ color: glow(AMBER) }));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.9, 48), new THREE.MeshBasicMaterial({ color: glow(TEAL, 1.2), transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })); portal.add(ring1, ring2, disc); bloomObj(portal);
    const mezo = new THREE.Group(); mezo.position.set(end.x - 2.1, end.y - 1.15, end.z - 4); sc.add(mezo);
    const ld = new THREE.TextureLoader(), mp = (n: string, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 2.6), new THREE.MeshBasicMaterial({ map: ld.load(`/mezo/${n}.webp`), transparent: true, depthWrite: false, fog: false })); m.renderOrder = z; m.position.z = z * 0.001; mezo.add(m); return m; };
    mp('legL', 1); mp('legR', 1); mp('torso', 2); const headA = mp('head-happy', 3), headB = mp('head-excited', 3); headB.visible = false;
    const pulses = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: glow(TEAL, 3) })); sc.add(m); bloomObj(m); return m; });
    // hologram: real models (shader) + particle burst when switching
    const holo = new THREE.Group(); sc.add(holo); holo.visible = false;
    const models: Model[] = KINDS.map((k, i) => { const m = buildModel(k, ACC[i]); m.group.visible = false; holo.add(m.group); return m; });
    const M = lite ? 1400 : 3200, SH = SHAPES(M), hp = new Float32Array(M * 3), hv = new Float32Array(M * 3), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3));
    const bMat = new THREE.PointsMaterial({ size: lite ? 0.09 : 0.06, color: AMBER, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), bPts = new THREE.Points(hg, bMat); bPts.frustumCulled = false; holo.add(bPts);
    const baseM = new THREE.MeshBasicMaterial({ color: glow(TEAL, 2), transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }), base = new THREE.Mesh(new THREE.RingGeometry(1.9, 1.98, 64), baseM), scan = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.55, 64), baseM); base.rotation.x = scan.rotation.x = -Math.PI / 2; base.position.y = -2.4; holo.add(base, scan); bloomObj(holo);
    let hIdx = -1, hPrev = -1, tSw = 0, burst = 0, lastFocus = -2, lastChap = -1, ex = 0; const holoS = lite ? 0.95 : 1.2, bx = new THREE.Box3(), v3 = new THREE.Vector3();
    // post (selective bloom + grade)
    const BL = new THREE.Layers(); BL.set(1); const darkM = new THREE.MeshBasicMaterial({ color: 0 }), darkS = new THREE.SpriteMaterial({ color: 0 }), stash = new Map<THREE.Object3D, THREE.Material | THREE.Material[]>(), hid: THREE.Object3D[] = [];
    const dark = (o: THREE.Object3D) => { if (BL.test(o.layers)) return; const sp = o as THREE.Sprite, m = o as THREE.Mesh; if (sp.isSprite) { stash.set(o, sp.material); sp.material = darkS; } else if (m.isMesh) { stash.set(o, m.material); m.material = darkM; } else if (((o as THREE.Points).isPoints || (o as THREE.Line).isLine) && o.visible) { o.visible = false; hid.push(o); } };
    const unDark = () => { stash.forEach((mt, o) => { if ((o as THREE.Sprite).isSprite) (o as THREE.Sprite).material = mt as THREE.SpriteMaterial; else (o as THREE.Mesh).material = mt; }); stash.clear(); hid.forEach(o => (o.visible = true)); hid.length = 0; };
    let bloomC: EffectComposer | null = null, finC: EffectComposer | null = null, fx: ShaderPass | null = null;
    if (!lite) { try {
      bloomC = new EffectComposer(r); bloomC.renderToScreen = false; bloomC.addPass(new RenderPass(sc, cam)); bloomC.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.85, 0.5, 0.12));
      const mix = new ShaderPass(new THREE.ShaderMaterial({ uniforms: { baseTexture: { value: null }, bloomTexture: { value: bloomC.renderTarget2.texture } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'uniform sampler2D baseTexture; uniform sampler2D bloomTexture; varying vec2 vUv; void main(){ gl_FragColor = texture2D(baseTexture,vUv) + texture2D(bloomTexture,vUv); }' }), 'baseTexture');
      fx = new ShaderPass(FXS); finC = new EffectComposer(r); finC.addPass(new RenderPass(sc, cam)); finC.addPass(mix); finC.addPass(fx); finC.addPass(new OutputPass());
    } catch { bloomC = finC = null; } }
    let lowQ = false; const renderFrame = () => {
      if (r.xr.isPresenting || !bloomC || !finC || lowQ) { r.toneMapping = THREE.NoToneMapping; r.render(sc, cam); return; }
      r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x000000); sc.traverse(dark); bloomC.render(); unDark(); r.setClearColor(bg); finC.render();
    };
    // interaction
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), mouse = { x: 0, y: 0, tx: 0, ty: 0 }; let hover: THREE.Object3D | null = null, down = { x: 0, y: 0 };
    const sce = scroller.current!; let max = 1; const calc = () => { max = Math.max(1, sce.scrollHeight - sce.clientHeight); }; calc();
    goTo.current = (v: number) => { sce.scrollTo({ top: v * max, behavior: reduce ? 'auto' : 'smooth' }); };
    setTimeout(() => { calc(); if (origin.at != null && CHAP_P[origin.at] != null) { p = CHAP_P[origin.at]; sce.scrollTop = p * max; } }, 160);
    const onResize = () => { W = innerWidth; H = innerHeight; r.setSize(W, H); bloomC?.setSize(W, H); finC?.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); calc(); };
    applyQ.current = (l: boolean) => { lowQ = l; dpr = l ? 1 : Math.min(devicePixelRatio, 2); r.setPixelRatio(dpr); bloomC?.setPixelRatio(dpr); finC?.setPixelRatio(dpr); stars.geometry.setDrawRange(0, l ? Math.floor(N / 3) : N); onResize(); };
    const pick = (e: PointerEvent) => { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, cam); const h = ray.intersectObjects(cards)[0]; return h ? h.object : null; };
    const stopTour = () => { if (tourRef.current) { tourRef.current = false; setTour(false); } };
    const onMove = (e: PointerEvent) => { mouse.tx = (e.clientX / innerWidth - 0.5) * 2; mouse.ty = (e.clientY / innerHeight - 0.5) * 2; hover = pick(e); sce.style.cursor = hover ? 'pointer' : 'default'; };
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; stopTour(); };
    const onUp = (e: PointerEvent) => { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) { const o = pick(e); if (o) { restore(); location.href = `/projects/${o.userData.slug}`; } } };
    // guided tour: timed camera moves with holds (explode view at every project); speed x1/x2/x3
    const STEPS: { to: number; dur: number; hold: number }[] = [{ to: 0.03, dur: 1.2, hold: 2.2 }, { to: 0.11, dur: 3, hold: 2.8 }, { to: 0.22, dur: 3, hold: 2.8 }, ...KINDS.flatMap((_, i) => [{ to: dwS(i) + 0.003, dur: 3.2, hold: 1.6 }, { to: dwS(i) + DW * 0.55, dur: 3.2, hold: 2.4 }]), { to: 0.93, dur: 3.5, hold: 2.8 }, { to: 1, dur: 3, hold: 3 }];
    const tSt = { i: 0, t: 0, from: 0, phase: 'move' as 'move' | 'hold' };
    tourToggle.current = () => { tourRef.current = !tourRef.current; if (tourRef.current) { const k = STEPS.findIndex(s => s.to > p + 0.005); tSt.i = k < 0 ? 0 : k; tSt.t = 0; tSt.phase = 'move'; tSt.from = k < 0 ? 0 : p; } setTour(tourRef.current); };
    let snapT = 0; const onScroll = () => { clearTimeout(snapT); if (tourRef.current || r.xr.isPresenting) return; snapT = window.setTimeout(() => { const q = sce.scrollTop / max; for (let i = 0; i < 5; i++) { const l = (q - trS(i)) / TRAV; if (l > 0.35 && l < 1) { goTo.current(dwS(i) + 0.004); return; } if (l > 0 && l <= 0.35 && i > 0) { goTo.current(dwE(i - 1)); return; } } }, 170); };
    key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); else if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) { e.preventDefault(); stopTour(); const n = CHAP_P.findIndex(c => c > p + 0.008); goTo.current(CHAP_P[n < 0 ? 9 : n]); } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); stopTour(); let n = 0; CHAP_P.forEach((c, i) => { if (c < p - 0.008) n = i; }); goTo.current(CHAP_P[n]); } else if (e.key === ' ') { e.preventDefault(); tourToggle.current(); } };
    sce.addEventListener('pointermove', onMove); sce.addEventListener('pointerdown', onDown); sce.addEventListener('pointerup', onUp); sce.addEventListener('scroll', onScroll, { passive: true }); sce.addEventListener('wheel', stopTour, { passive: true }); addEventListener('keydown', key); addEventListener('resize', onResize);
    shot.current = () => { renderFrame(); const a = document.createElement('a'); a.href = r.domElement.toDataURL('image/png'); a.download = 'mazen-journey.png'; a.click(); };
    // VR / AR gallery (holograms around you)
    let vrOn = false, vrG: THREE.Group | null = null, savedFog: THREE.Fog | THREE.FogExp2 | null = null; const vrModels: Model[] = [], hidden: [THREE.Object3D, boolean][] = [];
    const enterGallery = (mode: 'vr' | 'ar') => {
      vrOn = true; sc.children.forEach(o => { hidden.push([o, o.visible]); o.visible = false; }); savedFog = sc.fog; sc.fog = null; vrG = new THREE.Group();
      KINDS.forEach((k, i) => { const m = buildModel(k, ACC[i]); bloomObj(m.group); m.uni.uBase.value = -1000; m.uni.uHeight.value = 2000; const a = (i / 5) * Math.PI * 2, rad = mode === 'vr' ? 2.4 : 0.8, h = new THREE.Group(); h.position.set(Math.sin(a) * rad, mode === 'vr' ? 1.3 : 0.9, -Math.cos(a) * rad); h.scale.setScalar(mode === 'vr' ? 0.45 : 0.14); h.rotation.y = -a; h.add(m.group); vrG!.add(h); vrModels.push(m);
        const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(512, 96, g => { g.font = '700 44px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(projects[i][lang].title, 256, 60); }), transparent: true, depthTest: false })); lb.scale.set(mode === 'vr' ? 1.6 : 0.5, mode === 'vr' ? 0.3 : 0.09, 1); lb.position.set(h.position.x, h.position.y + (mode === 'vr' ? 0.95 : 0.3), h.position.z); vrG!.add(lb); });
      sc.add(vrG); if (mode === 'ar') r.setClearColor(0x000000, 0); else r.setClearColor(0x03060c, 1);
    };
    const exitGallery = () => { vrOn = false; if (vrG) { sc.remove(vrG); vrG = null; } vrModels.length = 0; hidden.forEach(([o, v]) => (o.visible = v)); hidden.length = 0; sc.fog = savedFog; r.setClearColor(bg, 1); };
    xrStart.current = async (mode) => { try { const nav = navigator as unknown as { xr: { requestSession: (m: string, o: unknown) => Promise<{ addEventListener: (e: string, f: () => void) => void }> } }; const sess = await nav.xr.requestSession(mode === 'vr' ? 'immersive-vr' : 'immersive-ar', { optionalFeatures: ['local-floor', 'bounded-floor'] }); r.xr.setReferenceSpaceType('local-floor'); await r.xr.setSession(sess as unknown as XRSession); enterGallery(mode); sess.addEventListener('end', exitGallery); } catch { say(ar ? 'تعذّر بدء الواقع الممتد على هذا الجهاز' : 'Could not start XR on this device'); } };
    // loop
    let warp = reduce ? 0 : 1, ema = 0.016, slow = 0, slow2 = 0, velS = 0; const clock = new THREE.Clock(), look = new THREE.Vector3(), tc = new THREE.Color(), tealC = new THREE.Color(TEAL), bgT = new THREE.Color();
    const ENV = [0x05080f, 0x080b1e, 0x031419, 0x05080f, 0x160d05, 0x03161c], STAR = [0xffffff, 0xbfeee6, 0xc9d0ff, 0xffffff, 0xffe3b8, 0xbff7ee];
    const loop = () => {
      const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
      ema = ema * 0.9 + dt * 0.1; slow = time > 1.5 && ema > 0.03 ? slow + dt : 0;
      if (slow > 1.5 && dpr > 1) { dpr = Math.max(1, dpr * 0.75); r.setPixelRatio(dpr); bloomC?.setPixelRatio(dpr); finC?.setPixelRatio(dpr); onResize(); slow = 0; ema = 0.016; }
      slow2 = time > 7 && dpr <= 1 && ema > 0.05 ? slow2 + dt : 0; if (slow2 > 3) { setMode('story'); return; }
      if (vrOn) { vrModels.forEach((m, i) => m.update(time, ss(0, 1, Math.sin(time * 0.35 + i) * 0.5 + 0.5))); r.toneMapping = THREE.NoToneMapping; r.render(sc, cam); return; }
      if (tourRef.current) { const st = STEPS[tSt.i]; if (!st) { tourRef.current = false; setTour(false); } else { tSt.t += dt * spdRef.current; if (tSt.phase === 'move') { const k = ss(0, 1, tSt.t / st.dur); sce.scrollTop = (tSt.from + (st.to - tSt.from) * k) * max; if (tSt.t >= st.dur) { tSt.phase = 'hold'; tSt.t = 0; } } else if (tSt.t >= st.hold) { tSt.from = st.to; tSt.i++; tSt.t = 0; tSt.phase = 'move'; } } }
      const target = sce.scrollTop / max; p += (target - p) * (reduce ? 0.3 : lite ? 0.14 : 0.06); velS += (Math.abs(target - p) - velS) * 0.1;
      warp = Math.max(0, warp - dt / 2.6); const w = warp * warp; tm.opacity = w * 0.55;
      const u = uOf(Math.min(1, Math.max(0, p))), c = at(u), tg2 = curve.getTangentAt(Math.min(1, Math.max(0, u))); mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;
      cam.position.set(c.x + mouse.x * 0.7, c.y - mouse.y * 0.45 + Math.sin(time * 0.6) * 0.05, c.z); look.copy(c).addScaledVector(tg2, 12); look.x += mouse.x * 1.2; look.y -= mouse.y * 0.8; cam.lookAt(look); cam.rotateZ(-mouse.x * 0.04); cam.fov = 60 + w * 55 + Math.min(14, velS * 260); cam.updateProjectionMatrix();
      let act = 0; RANGES.forEach(([a0], i) => { if (p >= a0 - 0.02) act = i; }); let cIdx = 0; THRESH.forEach((q, i) => { if (p >= q - 0.005) cIdx = i; }); if (cIdx !== lastChap) { lastChap = cIdx; setChap(cIdx); }
      const inProj = p >= trS(0) - 0.01 && p < 0.9; let idx = -1; if (inProj) { idx = 0; for (let i = 0; i < 5; i++) if (p >= trS(i) + TRAV * 0.5) idx = i; }
      if (idx >= 0) bgT.set(ACC[idx % 5]).multiplyScalar(0.07).add(tealC.clone().multiplyScalar(0.012)); else bgT.set(ENV[act]);
      bg.lerp(bgT, 0.03); r.setClearColor(bg); (sc.fog as THREE.FogExp2).color.copy(bg);
      if (idx >= 0) tc.set(ACC[idx % 5]); else tc.set(STAR[act]); starMat.color.lerp(tc, 0.05); routeMat.color.lerp(idx >= 0 ? tc : tealC, 0.05);
      core.rotation.y += dt * 0.3; rings.forEach((m, i) => { m.rotation.x += dt * (0.4 + i * 0.25); m.rotation.y += dt * (0.3 - i * 0.1); });
      labels.forEach(s => { const { c: cc, a: aa, d: dd } = s.userData as { c: THREE.Vector3; a: number; d: THREE.Object3D }, ang = aa + time * 0.35; s.position.set(cc.x + Math.cos(ang) * 3.2, cc.y + Math.sin(ang) * 2.2, cc.z); dd.position.set(s.position.x, s.position.y - 0.55, s.position.z); });
      pulses.forEach((m, i) => m.position.copy(at((time * 0.04 + i / 3) % 1)));
      cards.forEach(m => { const mt = m.material as THREE.MeshBasicMaterial, a = Math.min(1, Math.max(0, (28 - cam.position.distanceTo(m.position)) / 12)), isF = m.userData.i === idx, hv2 = hover === m ? 1.08 : 1, s2 = m.scale.x + (hv2 * (0.88 + 0.12 * a) - m.scale.x) * 0.12; m.scale.setScalar(s2); m.position.y = m.userData.y + Math.sin(time * 0.9 + m.userData.i) * 0.12; mt.opacity += (a * (idx < 0 || isF ? 1 : 0.85) - mt.opacity) * 0.15; });
      ring1.rotation.z += dt * 0.25; ring2.rotation.z -= dt * 0.18; (disc.material as THREE.MeshBasicMaterial).opacity = 0.1 + Math.sin(time * 3) * 0.03;
      mezo.rotation.y = Math.atan2(cam.position.x - mezo.position.x, cam.position.z - mezo.position.z); const arrived = p > 0.97; mezo.position.y = end.y - 1.15 + (arrived ? Math.abs(Math.sin(time * 2.4)) * 0.3 : Math.sin(time * 2) * 0.03); headA.visible = !arrived; headB.visible = arrived;
      if (idx !== hIdx) { hPrev = hIdx; hIdx = idx; tSw = time; if (hPrev >= 0 && idx >= 0) { burst = 1; hp.set(SH[hPrev]); for (let i = 0; i < M; i++) { const a = Math.random() * 6.283, z = Math.random() * 2 - 1, sq = Math.sqrt(1 - z * z), k = 2 + Math.random() * 5; hv[i * 3] = sq * Math.cos(a) * k; hv[i * 3 + 1] = z * k; hv[i * 3 + 2] = sq * Math.sin(a) * k; } } }
      if (hIdx !== lastFocus) { lastFocus = hIdx; setFocus(hIdx); }
      holo.visible = hIdx >= 0 || (hPrev >= 0 && time - tSw < 0.6);
      if (holo.visible) {
        holo.position.copy(c).addScaledVector(tg2, 14); holo.position.y += 0.3; holo.rotation.y = Math.sin(time * 0.3) * 0.55; holo.scale.setScalar(holoS);
        const dwp = hIdx >= 0 ? (p - dwS(hIdx)) / DW : 0; ex = hIdx >= 0 ? ss(0.06, 0.4, dwp) * (1 - ss(0.8, 0.98, dwp)) : 0;
        models.forEach((m, i) => { const rv = i === hIdx ? ss(0, 1, (time - tSw - (hPrev >= 0 ? 0.35 : 0)) / 1.3) : i === hPrev ? 1 - ss(0, 1, (time - tSw) / 0.4) : 0; m.group.visible = rv > 0.001; if (m.group.visible) { m.uni.uReveal.value = rv; m.uni.uBase.value = holo.position.y + m.h0 * holoS; m.uni.uHeight.value = m.hh * holoS; m.update(time, i === hIdx ? ex : 0); } });
        baseM.opacity = 0.35 * (0.7 + 0.3 * Math.sin(time * 3)); scan.position.y = -2.4 + ((time * 0.5) % 1) * 4.6; scan.scale.setScalar(0.85 + 0.15 * Math.sin(time * 2)); if (burst > 0.01) { burst *= Math.pow(0.35, dt); bMat.opacity = burst * 0.8; bMat.color.set(ACC[Math.max(0, hPrev) % 5]); for (let i = 0; i < M * 3; i++) hp[i] += hv[i] * dt; hg.attributes.position.needsUpdate = true; } else bMat.opacity = 0;
      } else ex = 0;
      peek.current?.classList.toggle('off', ex > 0.25);
      if (hIdx >= 0 && ex > 0.5) HOT[KINDS[hIdx]].forEach((d, j) => { const e = hotEls.current[j]; if (!e) return; const part = models[hIdx].parts[d.part]; if (!part) { e.style.opacity = '0'; return; } bx.setFromObject(part).getCenter(v3); v3.project(cam); e.style.opacity = v3.z < 1 ? String(Math.min(1, (ex - 0.5) * 3)) : '0'; e.style.pointerEvents = ex > 0.6 ? 'auto' : 'none'; e.style.transform = `translate(${(v3.x * 0.5 + 0.5) * W}px,${(-v3.y * 0.5 + 0.5) * H}px) translate(-50%,-50%)`; });
      else hotEls.current.forEach(e => { if (e) { e.style.opacity = '0'; e.style.pointerEvents = 'none'; } });
      dots.current.forEach((d, i) => d && d.classList.toggle('on', i === cIdx));
      RANGES.forEach(([a, b], i) => { const e = panels.current[i]; if (!e) return; const f = Math.max(0, Math.min(1, Math.min((p - a) / 0.025, (b - p) / 0.025))); e.style.opacity = String(f); e.style.transform = `translateY(${(1 - f) * 24}px)`; e.style.pointerEvents = f > 0.5 ? 'auto' : 'none'; });
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, p)})`; if (hint.current) hint.current.style.opacity = p < 0.02 ? '1' : '0';
      if (fx) { fx.uniforms.uTime.value = time; fx.uniforms.uCA.value = Math.min(0.006, w * 0.01 + velS * 0.03); }
      renderFrame();
    };
    r.setAnimationLoop(loop);
    return () => { r.setAnimationLoop(null); clearTimeout(snapT); au.current?.stop(); au.current?.ac.close().catch(() => {}); au.current = null; restore(); removeEventListener('resize', onResize); sce.removeEventListener('pointermove', onMove); sce.removeEventListener('pointerdown', onDown); sce.removeEventListener('pointerup', onUp); sce.removeEventListener('scroll', onScroll); sce.removeEventListener('wheel', stopTour);
      sc.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mt = m.material as THREE.Material | undefined; if (mt) mt.dispose(); }); bloomC?.dispose(); finC?.dispose(); r.dispose(); r.domElement.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, mode]);

  if (mode === 'story') return <JourneyStory lang={lang} email={email} calendly={calendly} onClose={onClose} />;
  const book = calendly || `mailto:${email}?subject=${encodeURIComponent('Call request')}`;
  const copyLink = async () => { try { await navigator.clipboard.writeText(location.origin + location.pathname + '#j-' + chap); say(ar ? 'تم نسخ الرابط ✓' : 'Link copied ✓'); } catch { say(location.href); } };
  const fp = focus >= 0 ? projects[focus] : null, fm = fp ? PM[fp.slug] || {} : {}, img = fm.images?.[0], yt = fm.video?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return <div className="j-overlay" dir={ar ? 'rtl' : 'ltr'} role="dialog" aria-modal="true" aria-label={ar ? 'الرحلة ثلاثية الأبعاد' : '3D journey'} style={{ ['--cx' as string]: origin.x + 'px', ['--cy' as string]: origin.y + 'px' }}>
    <div className="j-canvas" ref={mount} />
    <div className="j-scroll" ref={scroller}><div style={{ height: isLite ? '900vh' : '1400vh' }} /></div>
    <div className="j-ui">
      <div className="j-toprail"><div ref={bar} /></div>
      <div className="j-top"><span>MAZEN <i>/ {ar ? 'الرحلة' : 'JOURNEY'}</i></span><div className="j-tools">
        <button onClick={() => tourToggle.current()}>{tour ? '⏸' : '▶'} {ar ? 'جولة' : 'Tour'}</button><button onClick={() => { const n = spd >= 3 ? 1 : spd + 1; spdRef.current = n; setSpd(n); }} title="Tour speed">×{spd}</button>
        <button onClick={toggleSound} aria-pressed={snd}>{snd ? '🔊' : '🔇'} {ar ? 'الصوت' : 'Sound'}</button>
        {snd && <input className="j-vol" type="range" min="0" max="1" step="0.05" value={vol} onChange={e => setVol(+e.target.value)} aria-label="Volume" />}
        <button onClick={() => { const n = !low; setLow(n); applyQ.current(n); }}>{ar ? 'الجودة: ' : 'Quality: '}{low ? (ar ? 'منخفضة' : 'Low') : (ar ? 'عالية' : 'High')}</button>
        <button onClick={copyLink} title="Link">🔗</button><button onClick={() => shot.current()} title="Screenshot">📷</button>
        {xr.vr && <button onClick={() => xrStart.current('vr')}>VR</button>}{xr.ar && <button onClick={() => xrStart.current('ar')}>AR</button>}
        <button onClick={() => setMode('story')}>{ar ? 'خفيفة' : 'Lite'}</button>
        <button onClick={onClose} aria-label={ar ? 'خروج' : 'Exit'}>{ar ? 'خروج ✕' : 'Exit ✕'}</button></div></div>
      {t.map((x, i) => <div key={i} ref={e => { panels.current[i] = e; }} className={`j-panel j-p${i}`}><small>{x.k}</small><h2>{x.h}</h2><p>{x.s}</p>
        {i === 5 && <div className="j-cta"><a href={`mailto:${email}`}>{ar ? 'ابعت إيميل' : 'Send an email'}</a><a href={book} target={calendly ? '_blank' : undefined} rel="noreferrer">{ar ? 'احجز مكالمة' : 'Book a call'}</a><button onClick={onClose}>{ar ? 'ارجع للموقع' : 'Back to site'}</button></div>}</div>)}
      <nav className="j-chap" aria-label={ar ? 'الفصول' : 'Chapters'}>{CHAP_P.map((c, i) => <button key={i} ref={e => { dots.current[i] = e; }} onClick={() => { tourRef.current = false; setTour(false); goTo.current(c); }}><i /><span>{CHAP_L[lang][i]}</span></button>)}</nav>
      {fp && <div ref={peek} className={`j-peek ${focus % 2 ? 'l' : 'r'}`} key={fp.slug}><div className="j-peek-media">{img ? <img src={img} alt={fp[lang].title} /> : yt ? <><img src={`https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`} alt="" /><span className="j-play">▶</span></> : <ProjectVisual kind={fp.visual} />}</div><div className="j-peek-body"><small>{statusText[fm.status || fp.status][lang]}</small><h3>{fp[lang].title}</h3><p>{fp[lang].summary}</p><div className="j-tags">{fp.tags.map(x => <span key={x}>{x}</span>)}</div><a href={`/projects/${fp.slug}`}>{ar ? 'افتح المشروع' : 'Open project'} →</a></div></div>}
      {fp && HOT[KINDS[focus]].map((h, j) => <button key={fp.slug + j} ref={e => { hotEls.current[j] = e; }} className="j-hot" onClick={() => { setHot({ k: KINDS[focus], i: j }); au.current?.tick(); }}><b>{j + 1}</b><span>{h.t[ar ? 1 : 0]}</span></button>)}
      {hot && (() => { const h = HOT[hot.k][hot.i]; return <div className="j-hotinfo"><button className="j-x" onClick={() => setHot(null)} aria-label="Close">✕</button><small>0{hot.i + 1} · {projects[KINDS.indexOf(hot.k)][lang].title}</small><h3>{h.t[ar ? 1 : 0]}</h3><p>{h.d[ar ? 1 : 0]}</p><em>{ar ? 'عرض توضيحي مبسّط وليس نموذجًا دقيقًا.' : 'Illustrative concept view, not an exact model.'}</em></div>; })()}
      <div className="j-mezo" key={chap}><div className="j-mezo-say">{MEZO[lang][chap]}</div><div className="j-mezo-body"><img src="/mezo/legL.webp" alt="" /><img src="/mezo/legR.webp" alt="" /><img src="/mezo/torso.webp" alt="" /><img src={`/mezo/head-${MEZO_F[chap]}.webp`} alt="" /></div></div>
      <div className="j-hint" ref={hint}><span />{ar ? 'اسحب لتحت' : 'Scroll'}</div>
      {toast && <div className="j-toast">{toast}</div>}
    </div>
  </div>;
}
