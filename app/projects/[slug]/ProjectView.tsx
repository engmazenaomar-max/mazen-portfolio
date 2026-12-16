'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ov from '../../../content/overrides.json';
import { projects, statusText, type Status } from '../../../lib/projects';
import ProjectVisual from '../../ProjectVisual';
type CS = Partial<Record<'problem' | 'design' | 'components' | 'code' | 'tests', string>>;
type Meta = { status?: Status; video?: string; images?: string[]; url?: string; case?: Partial<Record<'en' | 'ar', CS>>; files?: { title: string; url: string }[] };
const M = (ov as unknown as { projectMeta?: Record<string, Meta> }).projectMeta || {};
const embed = (u: string) => { const y = u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/); return y ? { yt: true, src: `https://www.youtube.com/embed/${y[1]}` } : /\.(mp4|webm)(\?|$)/i.test(u) ? { yt: false, src: u } : null; };
export default function ProjectView({ slug }: { slug: string }) {
  const p = projects.find(x => x.slug === slug)!; const meta = M[slug] || {};
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  useEffect(() => { try { if (localStorage.getItem('lang') === 'ar') setLang('ar'); } catch {} }, []);
  const ar = lang === 'ar', d = p[lang], st = meta.status || p.status, vid = meta.video ? embed(meta.video) : null, cs: CS = meta.case?.[lang] || {}, files = (meta.files || []).filter(f => f.url), imgs = (meta.images || []).filter(Boolean);
  const flip = () => { const n = ar ? 'en' : 'ar'; setLang(n); try { localStorage.setItem('lang', n); } catch {} };
  return <main dir={ar ? 'rtl' : 'ltr'} className="proj-page">
    <header className="proj-bar wrap"><Link href="/#projects"><ArrowLeft size={15} />{ar ? 'كل المشاريع' : 'All projects'}</Link><button className="lang-btn" onClick={flip}>{ar ? 'EN' : 'عربي'}</button></header>
    <section className="wrap proj-hero"><div><span className="status-pill">{statusText[st][lang]}</span><h1>{d.title}</h1><p className="proj-type">{d.type}</p><p className="proj-sum">{d.summary}</p><div className="skill-tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div>{meta.url && <a className="button-ghost proj-link2" href={meta.url} target="_blank" rel="noreferrer">{ar ? 'رابط المشروع' : 'Project link'} ↗</a>}</div><div className="proj-visual"><ProjectVisual kind={p.visual} /></div></section>
    <section className="wrap proj-body">
      <h2>{ar ? 'أهم النقاط' : 'Highlights'}</h2><ul className="proj-points">{d.points.map(x => <li key={x}>{x}</li>)}</ul>
      {cs.problem && <><h2>{ar ? 'المشكلة' : 'The problem'}</h2><p className="proj-sum proj-case">{cs.problem}</p></>}
      {cs.design && <><h2>{ar ? 'التصميم' : 'Design'}</h2><p className="proj-sum proj-case">{cs.design}</p></>}
      {cs.components && <><h2>{ar ? 'المكونات' : 'Components'}</h2><ul className="proj-points">{cs.components.split('\n').filter(Boolean).map(x => <li key={x}>{x}</li>)}</ul></>}
      {cs.code && <><h2>{ar ? 'الكود' : 'Code'}</h2><pre className="proj-code" dir="ltr">{cs.code}</pre></>}
      {cs.tests && <><h2>{ar ? 'الاختبارات والنتائج' : 'Tests and results'}</h2><p className="proj-sum proj-case">{cs.tests}</p></>}
      {files.length > 0 && <><h2>{ar ? 'ملفات للتحميل' : 'Downloads'}</h2><div className="proj-files">{files.map(f => <a key={f.url} href={f.url} target="_blank" rel="noreferrer">{f.title || f.url} ↓</a>)}</div></>}
      <h2>{ar ? 'الفيديو' : 'Video'}</h2>
      {vid ? (vid.yt ? <div className="proj-video"><iframe src={vid.src} title={d.title} allowFullScreen loading="lazy" /></div> : <video className="proj-video" src={vid.src} controls preload="none" />) : <div className="media-soon">{ar ? 'فيديو المشروع هيتضاف هنا قريبًا.' : 'A project video will be added here soon.'}</div>}
      <h2>{ar ? 'الصور' : 'Gallery'}</h2>
      {imgs.length ? <div className="proj-gallery">{imgs.map(u => <img key={u} src={u} alt={d.title} loading="lazy" />)}</div> : <div className="media-soon">{ar ? 'صور المشروع هتتضاف هنا قريبًا.' : 'Project photos will be added here soon.'}</div>}
      <div className="proj-more-list"><h2>{ar ? 'مشاريع تانية' : 'More projects'}</h2>{projects.filter(x => x.slug !== slug).map(x => <Link key={x.slug} href={`/projects/${x.slug}`}>{x[lang].title} →</Link>)}</div>
      <div className="book-row"><Link className="button-ghost" href={`/projects/${slug}/print`}>{ar ? 'نسخة للطباعة (صفحة واحدة)' : 'Print one-pager'}</Link><Link className="button-primary" href="/#contact">{ar ? 'تواصل مع مازن' : 'Get in touch with Mazen'}</Link></div>
    </section>
  </main>;
}
