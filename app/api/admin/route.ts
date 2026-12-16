import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { ipOf, locked, failed, passed } from '../../../lib/guard';
export const runtime = 'nodejs';
const same = (p: unknown) => { const a = Buffer.from(String(p || '')), b = Buffer.from(process.env.ADMIN_PASSWORD || ''); return b.length > 0 && a.length === b.length && timingSafeEqual(a, b); };
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({})), ip = ipOf(req);
  if (locked(ip)) return NextResponse.json({ error: 'LOCKED' }, { status: 429 });
  if (!process.env.ADMIN_PASSWORD) return NextResponse.json({ error: 'NO_PASSWORD' }, { status: 503 });
  if (!same(b.password)) { failed(ip); return NextResponse.json({ error: 'BAD_PASSWORD' }, { status: 401 }); }
  passed(ip);
  if (b.action === 'verify') return NextResponse.json({ ok: true });
  const json = JSON.stringify(b.data, null, 2) + '\n';
  if (!b.data || typeof b.data !== 'object' || json.length > 60000) return NextResponse.json({ error: 'INVALID' }, { status: 400 });
  const { GITHUB_TOKEN: tk, GITHUB_REPO: repo } = process.env;
  if (b.action === 'preview') {
    if (!(tk && repo)) return NextResponse.json({ error: 'NO_STORAGE' }, { status: 501 });
    const h = { Authorization: `Bearer ${tk}`, Accept: 'application/vnd.github+json' }, api = `https://api.github.com/repos/${repo}`, main = process.env.GITHUB_BRANCH || 'main', pb = 'admin-preview';
    const ms = await fetch(`${api}/git/ref/heads/${main}`, { headers: h }); if (!ms.ok) return NextResponse.json({ error: 'GITHUB_FAILED' }, { status: 502 });
    const sha = (await ms.json()).object.sha, ex = await fetch(`${api}/git/ref/heads/${pb}`, { headers: h });
    if (ex.ok) await fetch(`${api}/git/refs/heads/${pb}`, { method: 'PATCH', headers: h, body: JSON.stringify({ sha, force: true }) }); else await fetch(`${api}/git/refs`, { method: 'POST', headers: h, body: JSON.stringify({ ref: `refs/heads/${pb}`, sha }) });
    const f = `${api}/contents/content/overrides.json`, cur = await fetch(`${f}?ref=${pb}`, { headers: h }), fsha = cur.ok ? (await cur.json()).sha : undefined;
    const put = await fetch(f, { method: 'PUT', headers: h, body: JSON.stringify({ message: 'Admin preview', content: Buffer.from(json).toString('base64'), sha: fsha, branch: pb }) });
    return put.ok ? NextResponse.json({ ok: true, mode: 'preview' }) : NextResponse.json({ error: 'GITHUB_FAILED' }, { status: 502 });
  }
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
