'use client';
import { useEffect, useRef } from 'react';
export default function Cursor() {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
    const el = r.current!; let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const mv = (e: PointerEvent) => { x = e.clientX; y = e.clientY; el.style.opacity = '1'; el.classList.toggle('hot', !!(e.target as HTMLElement).closest('a,button,input,select,textarea,.fx')); };
    const loop = () => { cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; el.style.transform = `translate(${cx}px,${cy}px)`; raf = requestAnimationFrame(loop); };
    addEventListener('pointermove', mv); loop();
    return () => { removeEventListener('pointermove', mv); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={r} className="cursor-glow" aria-hidden="true" />;
}
