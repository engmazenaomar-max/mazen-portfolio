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
  if (b.action === 'verify') return NextResponse.json({ ok: true });
  const json = JSON.stringify(b.data, null, 2) + '\n';
  if (!b.data || typeof b.data !== 'object' || json.length > 60000) return NextResponse.json({ error: 'INVALID' }, { status: 400 });
  const { GITHUB_TOKEN: tk, GITHUB_REPO: repo } = process.env;
  if (tk && repo) {
    const url = `https://api.github.com/repos/${repo}/contents/content/overrides.json`, br = process.env.GITHUB_BRANCH || 'main';
    const h = { Authorization: `Bearer ${tk}`, Accept: 'application/vnd.github+json' };
    const cur = await fetch(`${url}?ref=${br}`, { headers: h });
    const sha = cur.ok ? (await cur.json()).sha : undefined;
    const put = await fetch(url, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'Update site content from admin', content: Buffer.from(json).toString('base64'), sha, branch: br }) });
    return put.ok ? NextResponse.json({ ok: true, mode: 'github' }) : NextResponse.json({ error: 'GITHUB_FAILED' }, { status: 502 });
  }
  if (process.env.NODE_ENV !== 'production') { await fs.writeFile(path.join(process.cwd(), 'content', 'overrides.json'), json); return NextResponse.json({ ok: true, mode: 'local' }); }
  return NextResponse.json({ error: 'NO_STORAGE' }, { status: 501 });
}
