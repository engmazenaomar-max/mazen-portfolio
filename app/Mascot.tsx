'use client';
import { useEffect, useRef, useState } from 'react';
type Mood = 'idle' | 'grab' | 'fly' | 'dizzy' | 'happy';
const ALL = ['happy', 'curious', 'excited', 'surprised', 'determined', 'worried', 'playful'];
const ACTFACE: Record<string, string> = { hop: 'excited', look: 'curious', stretch: 'happy', tap: 'determined', bounce: 'playful' };
const FACE: Record<Mood, string> = { idle: 'happy', grab: 'worried', fly: 'excited', dizzy: 'surprised', happy: 'playful' };
const LINES: Record<string, [string, string]> = {
  about: ['That’s Mazen’s story 📖', 'دي حكاية مازن 📖'], skills: ['His toolbox! 🛠️', 'دي عدة شغله! 🛠️'], projects: ['Time for the projects! 🚀', 'وصلنا للمشاريع! 🚀'],
  'arduino-car': ['That’s the Arduino car! 🚗', 'ده مشروع العربية الذاتية! 🚗'], 'nano-robot': ['A medical nanorobot simulation! 🧬', 'محاكاة النانوروبوت الطبي! 🧬'],
  'green-brine': ['Smart desalination, love it! 💧', 'تحلية مياه ذكية! 💧'], solarloop: ['Solar power meets cooling ☀️❄️', 'الشمس والتبريد مع بعض ☀️❄️'], 'sar-drone': ['A rescue drone! 🚁', 'درون إنقاذ! 🚁'],
  goal: ['His goal: an internship! 🎯', 'هدفه تدريب هندسي! 🎯'], timeline: ['The story so far 🧭', 'حكاية الرحلة لحد دلوقتي 🧭'], youtube: ['Mazen’s YouTube channel 🎬', 'قناة مازن على يوتيوب 🎬'], notes: ['Short engineering notes 📝', 'ملاحظات هندسية قصيرة 📝'], contact: ['Say hi to Mazen! 💌', 'كلّم مازن! 💌'],
};
export default function Mascot({ lang, open, thinking, onToggle }: { lang: 'en' | 'ar'; open: boolean; thinking: boolean; onToggle: () => void }) {
  const box = useRef<HTMLDivElement>(null), tm = useRef(0), seen = useRef(new Set<string>());
  const s = useRef({ x: 0, y: 0, vx: 0, vy: 0, drag: false, moved: 0, lx: 0, ly: 0, ox: 0, oy: 0, flips: 0, dir: 0, t0: 0, raf: 0 });
  const [mood, setMood] = useState<Mood>('idle'); const [say, setSay] = useState(''); const [side, setSide] = useState<'l' | 'r'>('r');
  const turn = useRef<HTMLDivElement>(null), moodRef = useRef<Mood>('idle'); const [act, setAct] = useState('');
  const ar = lang === 'ar';
  const dim = () => ({ w: box.current?.offsetWidth || 60, h: box.current?.offsetHeight || 150 });
  const talk = (m: string, ms = 2200) => { setSide(s.current.x > innerWidth / 2 ? 'r' : 'l'); setSay(m); clearTimeout(tm.current); tm.current = window.setTimeout(() => setSay(''), ms); };
  const doAct = (a: string, ms = 1700) => { setAct(a); window.setTimeout(() => setAct(''), ms); };
  const put = () => { if (box.current) box.current.style.transform = `translate(${s.current.x}px,${s.current.y}px)`; };
  const clamp = () => { const q = s.current, z = dim(); q.x = Math.min(q.x, innerWidth - z.w); q.y = Math.min(q.y, innerHeight - z.h); put(); };
  useEffect(() => {
    const q = s.current, d = dim(); q.x = ar ? 14 : innerWidth - d.w - 14; q.y = innerHeight - d.h - 14; put();
    const t = window.setTimeout(() => talk(ar ? 'أنا ميزو! اسألني عن مازن 👋' : 'Hi, I’m Mezo! Ask me about Mazen 👋', 4500), 2500);
    addEventListener('resize', clamp);
    return () => { clearTimeout(t); removeEventListener('resize', clamp); cancelAnimationFrame(q.raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { // head turns toward the pointer (desktop)
    if (matchMedia('(pointer: coarse)').matches) return;
    const mv = (e: PointerEvent) => { if (s.current.drag || !turn.current || !box.current) return; const r = box.current.getBoundingClientRect(), c = (v: number) => Math.max(-1, Math.min(1, v)); turn.current.style.transform = `perspective(500px) rotateY(${c((e.clientX - (r.left + r.width / 2)) / 450) * 22}deg) rotateX(${-c((e.clientY - (r.top + r.height * 0.15)) / 400) * 10}deg)`; };
    addEventListener('pointermove', mv); return () => removeEventListener('pointermove', mv);
  }, []);
  useEffect(() => { // random idle actions so the body is never static
    const id = window.setInterval(() => { if (s.current.drag || document.hidden || moodRef.current !== 'idle') return; const l = ['hop', 'look', 'stretch', 'tap', 'bounce']; doAct(l[Math.floor(Math.random() * l.length)]); }, matchMedia('(pointer: coarse)').matches ? 14000 : 6500);
    return () => clearInterval(id);
  }, []);
  useEffect(() => { // section-aware comments
    const io = new IntersectionObserver(es => es.forEach(e => { const k = (e.target as HTMLElement).dataset.mezo || ''; if (e.isIntersecting && LINES[k] && !seen.current.has(k) && !s.current.drag) { seen.current.add(k); talk(LINES[k][ar ? 1 : 0], 2800); if (moodRef.current === 'idle') doAct('hop', 700); } }), { rootMargin: '-35% 0px -35% 0px' });
    document.querySelectorAll('[data-mezo]').forEach(n => io.observe(n)); return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ar]);
  const step = () => {
    const q = s.current, d = dim(), W = innerWidth - d.w, H = innerHeight - d.h;
    q.vy += 0.7; q.x += q.vx; q.y += q.vy;
    if (q.x < 0) { q.x = 0; q.vx *= -0.7; } if (q.x > W) { q.x = W; q.vx *= -0.7; }
    if (q.y < 0) { q.y = 0; q.vy *= -0.5; }
    if (q.y > H) { q.y = H; q.vy = Math.abs(q.vy) > 3 ? q.vy * -0.55 : 0; q.vx *= 0.88; }
    put();
    if (q.y >= H - 0.5 && Math.abs(q.vx) < 0.2 && Math.abs(q.vy) < 0.8) { q.vx = q.vy = 0; setMood(m => m === 'dizzy' ? m : 'idle'); return; }
    q.raf = requestAnimationFrame(step);
  };
  const down = (e: React.PointerEvent) => { const q = s.current; e.currentTarget.setPointerCapture(e.pointerId); cancelAnimationFrame(q.raf); Object.assign(q, { drag: true, moved: 0, lx: e.clientX, ly: e.clientY, ox: e.clientX - q.x, oy: e.clientY - q.y, vx: 0, vy: 0, flips: 0 }); setMood('grab'); };
  const move = (e: React.PointerEvent) => {
    const q = s.current; if (!q.drag) return; const d = dim();
    const dx = e.clientX - q.lx, dy = e.clientY - q.ly; q.lx = e.clientX; q.ly = e.clientY; q.moved += Math.abs(dx) + Math.abs(dy);
    q.x = Math.max(0, Math.min(innerWidth - d.w, e.clientX - q.ox)); q.y = Math.max(0, Math.min(innerHeight - d.h, e.clientY - q.oy)); q.vx = dx; q.vy = dy; put();
    if (Math.abs(dx) > 7) {
      const dr = Math.sign(dx), now = performance.now();
      if (now - q.t0 > 1400) { q.flips = 0; q.t0 = now; }
      if (dr !== q.dir) { q.flips++; q.dir = dr; }
      if (q.flips >= 6) { q.flips = 0; setMood('dizzy'); talk(ar ? 'دوّختني! 😵' : 'I’m dizzy! 😵'); window.setTimeout(() => setMood(m => (m === 'dizzy' ? 'idle' : m)), 2200); }
    }
  };
  const up = () => {
    const q = s.current; if (!q.drag) return; q.drag = false;
    if (q.moved < 8) { onToggle(); setMood('happy'); talk(open ? (ar ? 'نتكلم بعدين 👋' : 'Catch you later 👋') : (ar ? 'اتفضل اسألني! 😄' : 'Ask me anything! 😄'), 1800); window.setTimeout(() => setMood('idle'), 1800); return; }
    const c = (v: number) => Math.max(-45, Math.min(45, v * 1.5)); q.vx = c(q.vx); q.vy = c(q.vy);
    setMood(m => m === 'dizzy' ? m : 'fly'); talk(ar ? 'ويييي! 🚀' : 'Wheee! 🚀', 1500); q.raf = requestAnimationFrame(step);
  };
  moodRef.current = mood;
  const face = thinking && mood === 'idle' ? 'curious' : mood === 'idle' && open ? 'determined' : mood === 'idle' && act ? ACTFACE[act] : FACE[mood];
  return <div ref={box} className={`mascot ${mood}${act && mood === 'idle' ? ' act-' + act : ''}`} role="button" tabIndex={0} aria-label={ar ? 'افتح الشات مع ميزو' : 'Chat with Mezo'} aria-expanded={open}
    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}>
    {say && <div className={`mascot-say ${side}`}>{say}</div>}
    <div className="m-char"><img className="m-leg l" src="/mezo/legL.webp" alt="" draggable={false} /><img className="m-leg r" src="/mezo/legR.webp" alt="" draggable={false} /><img className="m-torso" src="/mezo/torso.webp" alt="" draggable={false} /><div className="m-head-turn" ref={turn}><div className="m-head">{ALL.map(n => <img key={n} className={n === face ? 'on' : ''} src={`/mezo/head-${n}.webp`} alt="" draggable={false} />)}</div></div></div>
  </div>;
}
