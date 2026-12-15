'use client';
import { useEffect, useRef } from 'react';

// Live three-channel signal (mechanical / electrical / software) that reacts to the cursor.
export default function Pulse() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, x = c.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lite = matchMedia('(max-width:800px), (pointer:coarse)').matches;
    const dpr = lite ? 1 : Math.min(devicePixelRatio || 1, 2);
    let vis = true, skip = 0;
    let w = 0, h = 0, mx = -1, t = 0, raf = 0;
    const fit = () => { const r = c.getBoundingClientRect(); w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const mv = (e: PointerEvent) => { const r = c.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; };
    const lv = () => { mx = -1; };
    fit();
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
    addEventListener('resize', fit); addEventListener('pointermove', mv); document.addEventListener('pointerleave', lv);
    const ch = [{ col: '#ffb23e', f: 1.1, p: 0 }, { col: '#2de2c8', f: 1.7, p: 2 }, { col: '#8b9bff', f: 2.6, p: 4 }];
    const beat = (u: number) => { const k = (((u * 2.2 - t * 0.3) % 1) + 1) % 1; return Math.exp(-Math.pow((k - 0.5) * 16, 2)) * 1.6 - Math.exp(-Math.pow((k - 0.57) * 22, 2)) * 0.5; };
    const draw = () => {
      if (!vis || document.hidden || document.documentElement.classList.contains('in-journey') || (lite && (skip++ % 3))) { raf = requestAnimationFrame(draw); return; }
      if (!reduce) t += 0.016;
      x.clearRect(0, 0, w, h);
      ch.forEach((s, i) => {
        x.beginPath(); x.strokeStyle = s.col; x.lineWidth = 1.6; x.shadowColor = s.col; x.shadowBlur = lite ? 0 : 12; x.globalAlpha = 0.8 - i * 0.15;
        const base = h * (0.32 + i * 0.2);
        for (let px = 0; px <= w; px += lite ? 10 : 3) {
          const u = px / w, near = mx < 0 ? 0 : Math.exp(-Math.pow((u - mx) * 6, 2));
          const y = base + Math.sin(u * s.f * 9 + t * (1 + i * 0.4) + s.p) * h * 0.03 * (1 + near * 4) - (i === 1 ? beat(u) * h * 0.1 : 0);
          px ? x.lineTo(px, y) : x.moveTo(px, y);
        }
        x.stroke();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('pointermove', mv); document.removeEventListener('pointerleave', lv); };
  }, []);
  return <canvas ref={ref} className="pulse-canvas" aria-hidden="true" />;
}
