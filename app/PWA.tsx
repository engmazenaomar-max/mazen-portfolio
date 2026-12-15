'use client';
import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
type BIP = Event & { prompt: () => Promise<void> };
export default function PWA({ lang }: { lang: 'en' | 'ar' }) {
  const [ev, setEv] = useState<BIP | null>(null), [ios, setIos] = useState(false), [tip, setTip] = useState(false);
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    if (matchMedia('(display-mode: standalone)').matches) return;
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const h = (e: Event) => { e.preventDefault(); setEv(e as BIP); };
    addEventListener('beforeinstallprompt', h); return () => removeEventListener('beforeinstallprompt', h);
  }, []);
  const ar = lang === 'ar';
  if (!ev && !ios) return null;
  return <><button className="install-btn" onClick={async () => { if (ev) { await ev.prompt(); setEv(null); } else setTip(t => !t); }}><Download size={13} />{ar ? 'ثبّت الموقع كتطبيق' : 'Install as app'}</button>{tip && <p className="install-tip">{ar ? 'اضغط زر المشاركة في Safari ثم "إضافة إلى الشاشة الرئيسية".' : 'In Safari tap Share, then “Add to Home Screen”.'}</p>}</>;
}
