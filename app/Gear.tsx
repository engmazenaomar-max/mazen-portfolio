'use client';
import { useEffect, useRef } from 'react';
const gear = (r: number, ri: number, n: number) => { const w = Math.PI * 2 / n, p: string[] = []; for (let i = 0; i < n; i++) { const a = i * w; [[ri, 0], [r, .15], [r, .45], [ri, .6]].forEach(([q, k]) => p.push(`${(Math.cos(a + k * w) * q).toFixed(1)},${(Math.sin(a + k * w) * q).toFixed(1)}`)); } return p.join(' '); };
export default function Gear() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mv = (e: PointerEvent) => { const el = ref.current; if (el) el.style.transform = `perspective(600px) rotateY(${(e.clientX / innerWidth - .5) * 40}deg) rotateX(${-(e.clientY / innerHeight - .5) * 40}deg)`; };
    addEventListener('pointermove', mv); return () => removeEventListener('pointermove', mv);
  }, []);
  return <div ref={ref} className="gears" aria-hidden="true"><svg viewBox="-60 -60 190 120"><g className="gear g1"><polygon points={gear(50, 40, 12)} /><circle r="14" /></g><g transform="translate(77,0)"><g className="gear g2"><polygon points={gear(30, 22, 8)} /><circle r="8" /></g></g></svg></div>;
}
