import { NextResponse } from 'next/server';
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL, tok = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const cmd = async (p: string) => { const r = await fetch(`${url}/${p}`, { headers: { Authorization: `Bearer ${tok}` }, cache: 'no-store' }); return Number((await r.json()).result || 0); };
export async function POST(req: Request) {
  if (!url || !tok) return NextResponse.json({ enabled: false });
  try {
    const b = await req.json().catch(() => ({})); const bot = /bot|crawl|spider|preview|headless/i.test(req.headers.get('user-agent') || '');
    const views = await cmd(b.session && !bot ? 'incr/visits:views' : 'get/visits:views');
    const unique = await cmd(b.first && !bot ? 'incr/visits:unique' : 'get/visits:unique');
    return NextResponse.json({ enabled: true, views, unique });
  } catch { return NextResponse.json({ enabled: false }); }
}
