import { NextResponse } from 'next/server';
export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return NextResponse.json({ error: 'NOT_CONFIGURED' }, { status: 503 });
  try {
    const b = await req.json();
    if (b.website) return NextResponse.json({ ok: true });
    const name = String(b.name || '').slice(0, 80), email = String(b.email || '').slice(0, 120), message = String(b.message || '').slice(0, 2000);
    if (!name || !/^\S+@\S+\.\S+$/.test(email) || message.length < 10) return NextResponse.json({ error: 'INVALID' }, { status: 400 });
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>', to: [process.env.CONTACT_TO || 'eng.mazen.a.omar@gmail.com'], reply_to: email, subject: `Portfolio message from ${name}`, text: `From: ${name} <${email}>\n\n${message}` }) });
    return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'SEND_FAILED' }, { status: 502 });
  } catch { return NextResponse.json({ error: 'SERVER_ERROR' }, { status: 500 }); }
}
