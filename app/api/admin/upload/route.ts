import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { ipOf, locked, failed, passed } from '../../../../lib/guard';
export const runtime = 'nodejs';
const same = (p: unknown) => { const a = Buffer.from(String(p || '')), b = Buffer.from(process.env.ADMIN_PASSWORD || ''); return b.length > 0 && a.length === b.length && timingSafeEqual(a, b); };
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({})), ip = ipOf(req);
  if (locked(ip)) return NextResponse.json({ error: 'LOCKED' }, { status: 429 });
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ error: 'NO_PASSWORD' }, { status: 503 });
  if (!same(b.password)) { failed(ip); return NextResponse.json({ error: 'BAD_PASSWORD' }, { status: 401 }); }
  passed(ip);
  const data = String(b.data || ''); if (!data || data.length > 3_500_000) return NextResponse.json({ error: 'TOO_LARGE' }, { status: 413 });
  const kind = b.type === 'pdf' ? 'pdf' : b.type === 'cv' ? 'cv' : 'img', safe = String(b.name || 'file').replace(/[^a-z0-9-]/gi, '').slice(0, 30) || 'file', stamp = Date.now();
  const rel = kind === 'cv' ? 'public/mazen-omar-cv.pdf' : kind === 'pdf' ? `public/docs/${safe}-${stamp}.pdf` : `public/projects/${safe}-${stamp}.jpg`, url = kind === 'cv' ? '/mazen-omar-cv.pdf' : '/' + rel.replace('public/', '');
  const { GITHUB_TOKEN: tk, GITHUB_REPO: repo } = process.env;
  if (tk && repo) {
    const h = { Authorization: `Bearer ${tk}`, Accept: 'application/vnd.github+json' }, br = process.env.GITHUB_BRANCH || 'main', f = `https://api.github.com/repos/${repo}/contents/${rel}`;
    let sha: string | undefined; if (kind === 'cv') { const cur = await fetch(`${f}?ref=${br}`, { headers: h }); if (cur.ok) sha = (await cur.json()).sha; }
    const put = await fetch(f, { method: 'PUT', headers: h, body: JSON.stringify({ message: `Admin upload ${rel}`, content: data, branch: br, sha }) });
    return put.ok ? NextResponse.json({ ok: true, url }) : NextResponse.json({ error: 'GITHUB_FAILED' }, { status: 502 });
  }
  if (process.env.NODE_ENV !== 'production') { await fs.mkdir(path.dirname(path.join(process.cwd(), rel)), { recursive: true }); await fs.writeFile(path.join(process.cwd(), rel), Buffer.from(data, 'base64')); return NextResponse.json({ ok: true, url }); }
  return NextResponse.json({ error: 'NO_STORAGE' }, { status: 501 });
}
