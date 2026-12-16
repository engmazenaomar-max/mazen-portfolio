'use client';
import { useEffect, useState } from 'react';
import { Youtube } from 'lucide-react';
type V = { id: string; title: string; date?: string };
export default function YouTubeSection({ lang, url }: { lang: 'en' | 'ar'; url: string }) {
  const [vs, setVs] = useState<V[]>([]), ar = lang === 'ar';
  useEffect(() => { fetch('/api/youtube').then(r => r.json()).then(d => setVs(Array.isArray(d.videos) ? d.videos : [])).catch(() => {}); }, []);
  return <section className="section wrap yt-section" data-mezo="youtube"><div className="section-heading"><h2>{ar ? 'من قناتي على يوتيوب' : 'From my YouTube channel'}</h2><p>{ar ? 'فيديوهات هندسية وتجارب ومشاريع.' : 'Engineering videos, experiments and projects.'}</p></div>
    <div className="yt-grid">{vs.slice(0, 3).map(v => <a key={v.id} className="yt-card fx" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noreferrer"><div className="yt-thumb"><img loading="lazy" src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt={v.title} /><span>▶</span></div><h3>{v.title}</h3>{v.date && <small>{new Date(v.date).toLocaleDateString(ar ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</small>}</a>)}
      <a className="yt-card yt-cta fx" href={url} target="_blank" rel="noreferrer"><Youtube size={34} /><h3>{ar ? 'اشترك في القناة' : 'Subscribe to the channel'}</h3><small>@Eng.Mazen.Ahmed.1</small></a></div></section>;
}
