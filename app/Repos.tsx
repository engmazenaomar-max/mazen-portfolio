'use client';
import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
type R = { id: number; name: string; description: string | null; html_url: string; language: string | null; stargazers_count: number; fork: boolean };
export default function Repos({ lang, user }: { lang: 'en' | 'ar'; user: string }) {
  const [rs, setRs] = useState<R[]>([]);
  useEffect(() => { fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=12`).then(r => r.ok ? r.json() : []).then((d: R[]) => setRs(Array.isArray(d) ? d.filter(x => !x.fork).slice(0, 6) : [])).catch(() => {}); }, [user]);
  if (!rs.length) return null;
  const ar = lang === 'ar';
  return <section className="section wrap repos-section"><div className="section-heading"><h2>{ar ? 'من GitHub مباشرة' : 'Live from GitHub'}</h2><p>{ar ? 'أحدث المستودعات، وبتتحدث تلقائيًا.' : 'My latest repositories, updated automatically.'}</p></div><div className="repos-grid">{rs.map(r => <a key={r.id} className="repo-card fx" href={r.html_url} target="_blank" rel="noreferrer"><strong>{r.name}</strong><p>{r.description || (ar ? 'بدون وصف بعد' : 'No description yet')}</p><span>{r.language && <em>{r.language}</em>}<i><Star size={13} />{r.stargazers_count}</i></span></a>)}</div></section>;
}
