'use client';
import { useState } from 'react';
export default function ContactForm({ lang, email }: { lang: 'en' | 'ar'; email: string }) {
  const ar = lang === 'ar';
  const [st, setSt] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = e.currentTarget; const d = Object.fromEntries(new FormData(f)); setSt('sending');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      if (r.ok) { setSt('ok'); f.reset(); }
      else if (r.status === 503) { location.href = `mailto:${email}?subject=${encodeURIComponent('Portfolio message from ' + d.name)}&body=${encodeURIComponent(String(d.message))}`; setSt('idle'); }
      else setSt('err');
    } catch { setSt('err'); }
  };
  return <form className="contact-form fx" onSubmit={submit}><h3>{ar ? 'ابعتلي رسالة' : 'Send me a message'}</h3>
    <input name="name" required maxLength={80} placeholder={ar ? 'اسمك' : 'Your name'} />
    <input name="email" type="email" required maxLength={120} placeholder={ar ? 'إيميلك' : 'Your email'} />
    <textarea name="message" required minLength={10} maxLength={2000} rows={5} placeholder={ar ? 'رسالتك…' : 'Your message…'} />
    <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
    <button className="button-primary" disabled={st === 'sending'}>{st === 'sending' ? (ar ? 'جاري الإرسال…' : 'Sending…') : (ar ? 'إرسال' : 'Send message')}</button>
    {st === 'ok' && <p className="form-ok" role="status">{ar ? 'وصلت رسالتك، وهرد عليك قريبًا.' : 'Message sent. I’ll reply soon.'}</p>}
    {st === 'err' && <p className="form-err" role="alert">{ar ? 'حصل خطأ، جرب تاني أو راسلني على الإيميل.' : 'Something went wrong. Try again or email me directly.'}</p>}
  </form>;
}
