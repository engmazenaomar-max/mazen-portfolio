'use client';
import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
export default function Visits({ lang }: { lang: 'en' | 'ar' }) {
  const [n, setN] = useState(0), [shown, setShown] = useState(0);
  useEffect(() => {
    let first = false, session = false;
    try { first = !localStorage.getItem('visitor'); localStorage.setItem('visitor', '1'); session = !sessionStorage.getItem('counted'); sessionStorage.setItem('counted', '1'); } catch {}
    fetch('/api/visits', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ first, session }) }).then(r => r.json()).then(d => d?.enabled && d.unique > 0 && setN(d.unique)).catch(() => {});
  }, []);
  useEffect(() => { if (!n) return; let i = 0; const id = setInterval(() => { i++; setShown(Math.round(n * Math.min(1, i / 24))); if (i >= 24) clearInterval(id); }, 35); return () => clearInterval(id); }, [n]);
  if (!n) return null;
  return <span className="visits"><Eye size={13} />{shown.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US')} {lang === 'ar' ? 'زائر' : 'visitors'}</span>;
}
