'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import ov from '../../../../content/overrides.json';
import { projects, statusText, type Status } from '../../../../lib/projects';
type CS = Partial<Record<'problem' | 'design' | 'components' | 'code' | 'tests', string>>;
const M = (ov as unknown as { projectMeta?: Record<string, { status?: Status; case?: Partial<Record<'en' | 'ar', CS>> }>; links?: Record<string, string> });
export default function PrintView({ slug }: { slug: string }) {
  const p = projects.find(x => x.slug === slug)!, meta = M.projectMeta?.[slug] || {}, L = { email: 'eng.mazen.a.omar@gmail.com', phone: '+20 102 014 9404', ...(M.links || {}) };
  const [lang, setLang] = useState<'en' | 'ar'>('en'); useEffect(() => { try { if (localStorage.getItem('lang') === 'ar') setLang('ar'); } catch {} }, []);
  const ar = lang === 'ar', d = p[lang], cs: CS = meta.case?.[lang] || {}, st = meta.status || p.status, site = typeof location !== 'undefined' ? location.origin : '';
  return <main className="cv-page" dir={ar ? 'rtl' : 'ltr'}>
    <div className="cv-actions no-print"><Link href={`/projects/${slug}`}>{ar ? 'رجوع' : 'Back'}</Link><button onClick={() => setLang(ar ? 'en' : 'ar')}>{ar ? 'English' : 'عربي'}</button><button className="on" onClick={() => window.print()}>{ar ? 'طباعة / حفظ PDF' : 'Print / Save as PDF'}</button></div>
    <article className="cv-sheet">
      <header><p className="cv-role">{ar ? 'م. مازن أحمد عمر · طالب هندسة ميكاترونكس' : 'Eng. Mazen Ahmed Omar · Mechatronics Engineering Student'}</p><h1>{d.title}</h1><p className="cv-contact">{d.type} · {statusText[st][lang]}</p></header>
      <section><h2>{ar ? 'نبذة' : 'Overview'}</h2><p>{d.summary}</p></section>
      <section><h2>{ar ? 'أهم النقاط' : 'Highlights'}</h2><ul>{d.points.map(x => <li key={x}>{x}</li>)}</ul><p><b>{ar ? 'التقنيات:' : 'Tech:'}</b> {p.tags.join(' · ')}</p></section>
      {cs.problem && <section><h2>{ar ? 'المشكلة' : 'The problem'}</h2><p className="proj-case">{cs.problem}</p></section>}
      {cs.design && <section><h2>{ar ? 'التصميم' : 'Design'}</h2><p className="proj-case">{cs.design}</p></section>}
      {cs.components && <section><h2>{ar ? 'المكونات' : 'Components'}</h2><ul>{cs.components.split('\n').filter(Boolean).map(x => <li key={x}>{x}</li>)}</ul></section>}
      {cs.tests && <section><h2>{ar ? 'الاختبارات والنتائج' : 'Tests and results'}</h2><p className="proj-case">{cs.tests}</p></section>}
      <footer className="cv-foot">© {new Date().getFullYear()} Eng. Mazen Ahmed Omar. {ar ? 'جميع الحقوق محفوظة. لا يجوز النسخ أو إعادة النشر دون إذن.' : 'All rights reserved. Do not copy or republish without permission.'}<br />{L.email} · {L.phone}{site ? ` · ${site}/projects/${slug}` : ''}</footer>
    </article>
  </main>;
}
