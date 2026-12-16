'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ov from '../../content/overrides.json';
import { projects, statusText } from '../../lib/projects';
type F = 'general' | 'robotics' | 'embedded';
const L = { email: 'eng.mazen.a.omar@gmail.com', phone: '+20 102 014 9404', linkedin: 'https://www.linkedin.com/in/mazen-omar-13b0b7419', github: 'https://github.com/engmazenaomar-max', ...((ov as unknown as { links?: Record<string, string> }).links || {}) };
const ORDER: Record<F, string[]> = { general: [], robotics: ['arduino-car', 'sar-drone', 'nano-robot'], embedded: ['arduino-car', 'green-brine', 'solarloop'] };
const T = {
  en: { role: 'Mechatronics Engineering Student', loc: 'Zagazig, Egypt', obj: 'Objective', objT: { general: 'Mechatronics engineering student seeking an engineering internship in mechatronics, robotics, automation or embedded systems.', robotics: 'Mechatronics engineering student seeking an internship in robotics and automation.', embedded: 'Mechatronics engineering student seeking an internship in embedded systems and IoT.' }, edu: 'Education', eduT: 'Mechatronics Engineering, Faculty of Engineering, Zagazig University', sk: 'Skills', proj: 'Projects', lang: 'Languages', langT: 'Arabic (native) · English (B1)', print: 'Print / Save as PDF', back: 'Back to site', tabs: { general: 'General', robotics: 'Robotics', embedded: 'Embedded' }, rights: 'All rights reserved.',
    groups: [['Programming', 'Python, C++, MATLAB'], ['Engineering', 'Mechatronics, Robotics, Embedded Systems, PLC'], ['Design', 'SolidWorks, AutoCAD'], ['Electronics', 'Arduino, Sensors, Basic Electronics'], ['AI', 'Artificial Intelligence, Machine Learning']] },
  ar: { role: 'طالب هندسة ميكاترونكس', loc: 'الزقازيق، مصر', obj: 'الهدف', objT: { general: 'طالب هندسة ميكاترونكس يبحث عن تدريب هندسي في الميكاترونكس أو الروبوتات أو الأتمتة أو الأنظمة المدمجة.', robotics: 'طالب هندسة ميكاترونكس يبحث عن تدريب في الروبوتات والأتمتة.', embedded: 'طالب هندسة ميكاترونكس يبحث عن تدريب في الأنظمة المدمجة وإنترنت الأشياء.' }, edu: 'التعليم', eduT: 'هندسة الميكاترونكس، كلية الهندسة، جامعة الزقازيق', sk: 'المهارات', proj: 'المشاريع', lang: 'اللغات', langT: 'العربية (لغة أم) · الإنجليزية (B1)', print: 'طباعة / حفظ PDF', back: 'رجوع للموقع', tabs: { general: 'عام', robotics: 'روبوتات', embedded: 'أنظمة مدمجة' }, rights: 'جميع الحقوق محفوظة.',
    groups: [['البرمجة', 'Python, C++, MATLAB'], ['الهندسة', 'ميكاترونكس، روبوتات، أنظمة مدمجة، PLC'], ['التصميم', 'SolidWorks, AutoCAD'], ['الإلكترونيات', 'Arduino، حساسات، إلكترونيات أساسية'], ['الذكاء الاصطناعي', 'AI, Machine Learning']] },
};
export default function CV() {
  const [lang, setLang] = useState<'en' | 'ar'>('en'), [f, setF] = useState<F>('general');
  useEffect(() => { try { if (localStorage.getItem('lang') === 'ar') setLang('ar'); } catch {} const q = new URLSearchParams(location.search).get('focus'); if (q === 'robotics' || q === 'embedded') setF(q); }, []);
  const t = T[lang], ar = lang === 'ar', ord = ORDER[f], list = [...projects].sort((a, b) => { const x = ord.indexOf(a.slug), y = ord.indexOf(b.slug); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }).slice(0, f === 'general' ? 5 : 3);
  const groups = f === 'embedded' ? [t.groups[3], t.groups[1], t.groups[0], t.groups[2], t.groups[4]] : f === 'robotics' ? [t.groups[1], t.groups[0], t.groups[3], t.groups[4], t.groups[2]] : t.groups;
  return <main className="cv-page" dir={ar ? 'rtl' : 'ltr'}>
    <div className="cv-actions no-print"><Link href="/">{t.back}</Link>{(['general', 'robotics', 'embedded'] as F[]).map(k => <button key={k} className={f === k ? 'on' : ''} onClick={() => setF(k)}>{t.tabs[k]}</button>)}<button onClick={() => setLang(ar ? 'en' : 'ar')}>{ar ? 'English' : 'عربي'}</button><button className="on" onClick={() => window.print()}>{t.print}</button></div>
    <article className="cv-sheet">
      <header><h1>{ar ? 'م. مازن أحمد عمر' : 'Eng. Mazen Ahmed Omar'}</h1><p className="cv-role">{t.role}</p><p className="cv-contact">{L.email} · {L.phone} · {t.loc}<br />{L.linkedin.replace('https://www.', '')} · {L.github.replace('https://', '')}</p></header>
      <section><h2>{t.obj}</h2><p>{t.objT[f]}</p></section>
      <section><h2>{t.edu}</h2><p>{t.eduT}</p></section>
      <section><h2>{t.sk}</h2>{groups.map(([a, b]) => <p key={a}><b>{a}:</b> {b}</p>)}</section>
      <section><h2>{t.proj}</h2>{list.map(p => <div key={p.slug} className="cv-proj"><b>{p[lang].title}</b> <i>({statusText[p.status][lang]})</i><p>{p[lang].summary}</p></div>)}</section>
      <section><h2>{t.lang}</h2><p>{t.langT}</p></section>
      <footer className="cv-foot">© {new Date().getFullYear()} Eng. Mazen Ahmed Omar. {t.rights}</footer>
    </article>
  </main>;
}
