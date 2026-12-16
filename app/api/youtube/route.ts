import { NextResponse } from 'next/server';
export const revalidate = 3600;
const CH = process.env.YOUTUBE_CHANNEL_ID || 'UCyLHvqLULQ9h67TBKOzFhww', dec = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
export async function GET() {
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CH}`, { next: { revalidate: 3600 } }); if (!r.ok) throw new Error('feed');
    const x = await r.text(), videos = [...x.matchAll(/<entry>[\s\S]*?<\/entry>/g)].slice(0, 6).map(m => { const e = m[0]; return { id: (e.match(/<yt:videoId>([^<]+)</) || [])[1], title: dec((e.match(/<title>([^<]+)</) || [])[1] || ''), date: (e.match(/<published>([^<]+)</) || [])[1] }; }).filter(v => v.id);
    return NextResponse.json({ videos });
  } catch { return NextResponse.json({ videos: [] }); }
}
