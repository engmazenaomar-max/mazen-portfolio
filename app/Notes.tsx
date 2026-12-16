'use client';
import ov from '../content/overrides.json';
type N = { date?: string; en: { title: string; body: string }; ar: { title: string; body: string } };
const NOTES = ((ov as unknown as { notes?: N[] }).notes || []).filter(n => n.en?.title || n.ar?.title);
export default function Notes({ lang }: { lang: 'en' | 'ar' }) {
  if (!NOTES.length) return null; const ar = lang === 'ar';
  return <section className="section wrap notes-section" data-mezo="notes"><div className="section-heading"><h2>{ar ? 'ملاحظات هندسية' : 'Engineering notes'}</h2><p>{ar ? 'أفكار قصيرة من رحلة التعلّم.' : 'Short thoughts from the learning journey.'}</p></div>
    <div className="notes-grid">{NOTES.map((n, i) => { const d = n[lang].title ? n[lang] : n.en; return <article key={i} className="note-card fx">{n.date && <small>{n.date}</small>}<h3>{d.title}</h3><p>{d.body}</p></article>; })}</div></section>;
}
