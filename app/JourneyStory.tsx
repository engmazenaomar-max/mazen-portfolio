'use client';
import { useEffect, useRef } from 'react';
import { projects, statusText, type Status } from '../lib/projects';
import ProjectVisual from './ProjectVisual';
import ov from '../content/overrides.json';
const PM = (ov as unknown as { projectMeta?: Record<string, { status?: Status; images?: string[] }> }).projectMeta || {};
const T = {
  en: { k: ['WELCOME', 'THE IDEA', 'TOOLS', 'PROJECTS', 'NEXT STEP', 'CONTACT'], h: ['Mazen Ahmed Omar', 'Where machines meet intelligence', 'Tools of the trade', 'Things I design and build', 'Looking for an internship', 'Let’s build something together'], s: ['Mechatronics engineer in the making.', 'Mechanics, electronics and software, woven into one discipline.', 'Languages, platforms and design tools.', 'Five projects. Tap one to open it.', 'Mechatronics, robotics, automation and embedded systems.', 'Say hello, book a call, or head back to the site.'], lite: 'Light version', back: 'Back to site', mail: 'Send an email', book: 'Book a call', open: 'Open project' },
  ar: { k: ['أهلًا بك', 'الفكرة', 'الأدوات', 'المشاريع', 'الخطوة الجاية', 'التواصل'], h: ['مازن أحمد عمر', 'حيث تلتقي الآلة بالذكاء', 'أدوات الصنعة', 'حاجات بصممها وبنفذها', 'بدوّر على تدريب هندسي', 'تعالى نبني حاجة سوا'], s: ['مهندس ميكاترونكس تحت التكوين.', 'ميكانيكا وإلكترونيات وبرمجة في تخصص واحد.', 'لغات ومنصات وأدوات تصميم.', 'خمس مشاريع. اضغط على أي واحد لتفتحه.', 'ميكاترونكس وروبوتات وأتمتة وأنظمة مدمجة.', 'ابعتلي رسالة أو احجز مكالمة أو ارجع للموقع.'], lite: 'النسخة الخفيفة', back: 'ارجع للموقع', mail: 'ابعت إيميل', book: 'احجز مكالمة', open: 'افتح المشروع' },
};
const SK = ['Python', 'C++', 'MATLAB', 'SolidWorks', 'AutoCAD', 'Arduino', 'PLC', 'Sensors', 'Robotics', 'Embedded', 'AI / ML', 'Mechatronics'];
export default function JourneyStory({ lang, email, calendly, onClose }: { lang: 'en' | 'ar'; email: string; calendly: string; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null), t = T[lang], ar = lang === 'ar';
  useEffect(() => {
    document.body.style.overflow = 'hidden'; const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; addEventListener('keydown', esc);
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { root: root.current, threshold: 0.2 }); root.current?.querySelectorAll('.js-sec').forEach(n => io.observe(n));
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', esc); io.disconnect(); };
  }, [onClose]);
  const book = calendly || `mailto:${email}?subject=${encodeURIComponent('Call request')}`;
  const sec = (i: number, extra?: React.ReactNode) => <section className="js-sec"><small>{t.k[i]}</small><h2>{t.h[i]}</h2><p>{t.s[i]}</p>{extra}</section>;
  return <div className="js-overlay" dir={ar ? 'rtl' : 'ltr'} ref={root}>
    <div className="j-top"><span>MAZEN <i>/ {t.lite}</i></span><div className="j-tools"><button onClick={onClose}>{ar ? 'خروج ✕' : 'Exit ✕'}</button></div></div>
    {sec(0)}{sec(1)}{sec(2, <div className="js-chips">{SK.map(s => <span key={s}>{s}</span>)}</div>)}
    {sec(3, <div className="js-cards">{projects.map(p => { const m = PM[p.slug] || {}, d = p[lang]; return <a key={p.slug} href={`/projects/${p.slug}`} className="js-card"><div className="js-media">{m.images?.[0] ? <img src={m.images[0]} alt={d.title} /> : <ProjectVisual kind={p.visual} />}</div><small>{statusText[m.status || p.status][lang]}</small><h3>{d.title}</h3><p>{d.summary}</p><b>{t.open} →</b></a>; })}</div>)}
    {sec(4)}{sec(5, <div className="j-cta"><a href={`mailto:${email}`}>{t.mail}</a><a href={book} target={calendly ? '_blank' : undefined} rel="noreferrer">{t.book}</a><button onClick={onClose}>{t.back}</button></div>)}
  </div>;
}
