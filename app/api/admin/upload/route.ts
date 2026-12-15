import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
export const runtime = 'nodejs';
const same = (p: unknown) => { const a = Buffer.from(String(p || '')), b = Buffer.from(process.env.ADMIN_PASSWORD || ''); return b.length > 0 && a.length === b.length && timingSafeEqual(a, b); };
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ error: 'NO_PASSWORD' }, { status: 503 });
  if (!same(b.password)) return NextResponse.json({ error: 'BAD_PASSWORD' }, { status: 401 });
  const data = String(b.data || ''); if (!data || data.length > 3_500_000) return NextResponse.json({ error: 'TOO_LARGE' }, { status: 413 });
  const name = `${String(b.name || 'img').replace(/[^a-z0-9-]/gi, '').slice(0, 30)}-${Date.now()}.jpg`, rel = `public/projects/${name}`;
  const { GITHUB_TOKEN: tk, GITHUB_REPO: repo } = process.env;
  if (tk && repo) {
    const put = await fetch(`https://api.github.com/repos/${repo}/contents/${rel}`, { method: 'PUT', headers: { Authorization: `Bearer ${tk}`, Accept: 'application/vnd.github+json' }, body: JSON.stringify({ message: `Add project image ${name}`, content: data, branch: process.env.GITHUB_BRANCH || 'main' }) });
    return put.ok ? NextResponse.json({ ok: true, url: `/projects/${name}` }) : NextResponse.json({ error: 'GITHUB_FAILED' }, { status: 502 });
  }
  if (process.env.NODE_ENV !== 'production') { await fs.writeFile(path.join(process.cwd(), rel), Buffer.from(data, 'base64')); return NextResponse.json({ ok: true, url: `/projects/${name}` }); }
  return NextResponse.json({ error: 'NO_STORAGE' }, { status: 501 });
}
