'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ov from '../../content/overrides.json';
import { projects, statusText } from '../../lib/projects';
const L = { email: 'eng.mazen.a.omar@gmail.com', phone: '+20 102 014 9404', linkedin: 'https://www.linkedin.com/in/mazen-omar-13b0b7419', github: 'https://github.com/engmazenaomar-max', ...((ov as unknown as { links?: Record<string, string> }).links || {}) };
const T = {
  en: { role: 'Mechatronics Engineering Student', loc: 'Zagazig, Egypt', obj: 'Objective', objT: 'Mechatronics engineering student seeking an engineering internship in mechatronics, robotics, automation or embedded systems.', edu: 'Education', eduT: 'Mechatronics Engineering, Faculty of Engineering, Zagazig University', sk: 'Skills', proj: 'Projects', lang: 'Languages', langT: 'Arabic (native) · English (B1)',
    groups: [['Programming', 'Python, C++, MATLAB'], ['Engineering', 'Mechatronics, Robotics, Embedded Systems, PLC'], ['Design', 'SolidWorks, AutoCAD'], ['Electronics', 'Arduino, Sensors, Basic Electronics'], ['AI', 'Artificial Intelligence, Machine Learning']], print: 'Print / Save as PDF', back: 'Back to site' },
  ar: { role: 'طالب هندسة ميكاترونكس', loc: 'الزقازيق، مصر', obj: 'الهدف', objT: 'طالب هندسة ميكاترونكس يبحث عن تدريب هندسي في الميكاترونكس أو الروبوتات أو الأتمتة أو الأنظمة المدمجة.', edu: 'التعليم', eduT: 'هندسة الميكاترونكس، كلية الهندسة، جامعة الزقازيق', sk: 'المهارات', proj: 'المشاريع', lang: 'اللغات', langT: 'العربية (لغة أم) · الإنجليزية (B1)',
    groups: [['البرمجة', 'Python, C++, MATLAB'], ['الهندسة', 'ميكاترونكس، روبوتات، أنظمة مدمجة، PLC'], ['التصميم', 'SolidWorks, AutoCAD'], ['الإلكترونيات', 'Arduino، حساسات، إلكترونيات أساسية'], ['الذكاء الاصطناعي', 'AI, Machine Learning']], print: 'طباعة / حفظ PDF', back: 'رجوع للموقع' },
};
export default function CV() {
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  useEffect(() => { try { if (localStorage.getItem('lang') === 'ar') setLang('ar'); } catch {} }, []);
  const t = T[lang], ar = lang === 'ar';
  return <main className="cv-page" dir={ar ? 'rtl' : 'ltr'}>
    <div className="cv-actions no-print"><Link href="/">{t.back}</Link><button onClick={() => setLang(ar ? 'en' : 'ar')}>{ar ? 'English' : 'عربي'}</button><button className="on" onClick={() => window.print()}>{t.print}</button></div>
    <article className="cv-sheet">
      <header><h1>{ar ? 'مازن أحمد عمر' : 'Mazen Ahmed Omar'}</h1><p className="cv-role">{t.role}</p><p className="cv-contact">{L.email} · {L.phone} · {t.loc}<br />{L.linkedin.replace('https://www.', '')} · {L.github.replace('https://', '')}</p></header>
      <section><h2>{t.obj}</h2><p>{t.objT}</p></section>
      <section><h2>{t.edu}</h2><p>{t.eduT}</p></section>
      <section><h2>{t.sk}</h2>{t.groups.map(([a, b]) => <p key={a}><b>{a}:</b> {b}</p>)}</section>
      <section><h2>{t.proj}</h2>{projects.map(p => <div key={p.slug} className="cv-proj"><b>{p[lang].title}</b> <i>({statusText[p.status][lang]})</i><p>{p[lang].summary}</p></div>)}</section>
      <section><h2>{t.lang}</h2><p>{t.langT}</p></section>
    </article>
  </main>;
}
