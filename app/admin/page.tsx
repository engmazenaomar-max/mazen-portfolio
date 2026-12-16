'use client';
import { useState } from 'react';
import { copy } from '../copy';
import { projects, statusText } from '../../lib/projects';
import init from '../../content/overrides.json';
type T = { title: string; type: string; desc: string };
type P = { en: T; ar: T; url: string };
type L = 'en' | 'ar';
type CS = Record<'problem' | 'design' | 'components' | 'code' | 'tests', string>;
type Meta = { status?: string; video?: string; images?: string[]; url?: string; case?: Partial<Record<L, Partial<CS>>>; files?: { title: string; url: string }[] };
type Note = { date: string; en: { title: string; body: string }; ar: { title: string; body: string } };
type D = { notes: Note[]; timeline: { en: string[]; ar: string[] }[]; hide: Record<string, boolean>; projectMeta: Record<string, Meta>; en: Record<string, string>; ar: Record<string, string>; colors: Record<string, string>; links: Record<string, string>; projects: P[] };
const keys = (l: L) => ['h1a', 'h1b', ...Object.entries(copy[l]).filter(([, v]) => typeof v === 'string').map(([k]) => k)];
const def = (l: L, k: string) => { const v = (copy[l] as Record<string, unknown>)[k]; return typeof v === 'string' ? v : ''; };
const blank = (): P => ({ en: { title: '', type: '', desc: '' }, ar: { title: '', type: '', desc: '' }, url: '' });
const linkDefs: Record<string, string> = { email: 'eng.mazen.a.omar@gmail.com', phone: '+20 102 014 9404', linkedin: 'https://www.linkedin.com/in/mazen-omar-13b0b7419', github: 'https://github.com/engmazenaomar-max', calendly: 'https://calendly.com/your-name (رابط الحجز)', youtube: 'https://www.youtube.com/@Eng.Mazen.Ahmed.1' };
const colorDefs: Record<string, string> = { cyan: '#42d9f5', amber: '#ffb23e', indigo: '#8b9bff' };

export default function Admin() {
  const [pw, setPw] = useState(''); const [ok, setOk] = useState(false); const [msg, setMsg] = useState(''); const [tab, setTab] = useState<L | 'more' | 'content'>('en');
  const [d, setD] = useState<D>({ en: {}, ar: {}, colors: {}, links: {}, projects: [], projectMeta: {}, notes: [], timeline: [], hide: {}, ...(init as object) } as D);
  const call = async (action: string) => { const r = await fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, password: pw, data: d }) }); return { r, j: await r.json().catch(() => ({})) }; };
  const login = async () => { const { r } = await call('verify'); r.ok ? (setOk(true), setMsg('')) : setMsg(r.status === 503 ? 'ADMIN_PASSWORD غير مضبوط على السيرفر' : 'كلمة السر غلط'); };
  const save = async () => {
    setMsg('جاري الحفظ…'); const { r, j } = await call('save');
    if (r.ok) setMsg(j.mode === 'github' ? 'تم الحفظ ✓ الموقع هيتحدث خلال دقيقة تقريبًا' : 'تم الحفظ محليًا ✓');
    else if (r.status === 501) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = 'overrides.json'; a.click(); setMsg('مفيش ربط GitHub، فنزّلت لك الملف. حطه في مجلد content وارفعه'); }
    else setMsg('فشل الحفظ (' + (j.error || r.status) + ')');
  };
  const preview = async () => { setMsg('جاري تجهيز المعاينة…'); const { r, j } = await call('preview'); setMsg(r.ok ? 'تم تجهيز المعاينة ✓ افتح Vercel، وادخل Deployments، وهتلاقي نشر جديد للفرع admin-preview. افتح رابط الـ Preview الخاص بيه وشوف التعديلات قبل ما تنشرها.' : r.status === 501 ? 'المعاينة محتاجة ربط GitHub (GITHUB_TOKEN وGITHUB_REPO).' : 'فشلت المعاينة (' + (j.error || r.status) + ')'); };
  const sendFile = async (type: 'pdf' | 'cv', name: string, f: File) => { setMsg('جاري رفع الملف…'); if (f.size > 2.5 * 1024 * 1024) { setMsg('الملف أكبر من 2.5 ميجا. ارفعه يدويًا على GitHub في مجلد public/docs.'); return null; } const data = await new Promise<string>(res => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(f); }); const r = await fetch('/api/admin/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw, type, name, data }) }), j = await r.json().catch(() => ({})); if (r.ok) { setMsg('تم رفع الملف ✓'); return j.url as string; } setMsg('فشل الرفع (' + (j.error || r.status) + ')'); return null; };
  const setCase = (slug: string, l: L, f: keyof CS, v: string) => setD(p => { const m = { ...(p.projectMeta?.[slug] || {}) }, c = { ...(m.case || {}) }, cl = { ...(c[l] || {}) }; if (v) cl[f] = v; else delete cl[f]; c[l] = cl; return { ...p, projectMeta: { ...(p.projectMeta || {}), [slug]: { ...m, case: c } } }; });
  const setFiles = (slug: string, text: string) => setD(p => { const m = { ...(p.projectMeta?.[slug] || {}) }; m.files = text.split('\n').map(x => x.trim()).filter(Boolean).map(x => { const [t, ...u] = x.split('|'); return u.length ? { title: t.trim(), url: u.join('|').trim() } : { title: '', url: t.trim() }; }); return { ...p, projectMeta: { ...(p.projectMeta || {}), [slug]: m } }; });
  const upd = (g: 'en' | 'ar' | 'colors' | 'links', k: string, v: string) => setD(p => { const n = { ...p[g] }; if (v) n[k] = v; else delete n[k]; return { ...p, [g]: n }; });
  const setMeta = (slug: string, f: keyof Meta, v: string) => setD(p => { const m = { ...(p.projectMeta?.[slug] || {}) } as Record<string, unknown>; if (v) m[f] = f === 'images' ? v.split('\n').map(x => x.trim()).filter(Boolean) : v; else delete m[f]; return { ...p, projectMeta: { ...(p.projectMeta || {}), [slug]: m as Meta } }; });
  const upload = async (slug: string, f: File) => {
    setMsg('جاري رفع الصورة…'); try { const bmp = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/jpeg', 0.82).split(',')[1], r = await fetch('/api/admin/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw, name: slug, data }) }), j = await r.json().catch(() => ({}));
      if (r.ok) { setMeta(slug, 'images', [...(d.projectMeta?.[slug]?.images || []), j.url].join('\n')); setMsg('تم رفع الصورة. اضغط "حفظ ونشر" لتظهر على الموقع.'); } else setMsg('فشل الرفع (' + (j.error || r.status) + ')'); } catch { setMsg('تعذّر قراءة الصورة'); }
  };
  const setProj = (i: number, f: (p: P) => P) => setD(p => ({ ...p, projects: p.projects.map((x, j) => j === i ? f(x) : x) }));
  if (!ok) return <main className="admin" dir="rtl"><div className="admin-box"><h1>لوحة التحكم</h1><input type="password" value={pw} placeholder="كلمة السر" onChange={e => setPw(e.target.value)} onKeyDown={e => e.key === 'Enter' && login()} /><button className="button-primary" onClick={login}>دخول</button><details className="admin-help"><summary>مش عارف الباسورد أو مش بيفتح؟</summary><ol><li>افتح vercel.com وادخل على مشروعك.</li><li>اضغط Settings ثم Environment Variables.</li><li>في خانة Key اكتب <code>ADMIN_PASSWORD</code> وفي خانة Value اكتب أي باسورد من اختيارك، واضغط Save.</li><li>ادخل Deployments، واضغط النقط الثلاث جنب آخر نشر، ثم Redeploy.</li><li>استنى دقيقة، وارجع هنا واكتب الباسورد اللي اخترته.</li></ol></details>{msg && <p className="form-err">{msg}</p>}</div></main>;
  return <main className="admin" dir="rtl"><div className="admin-box wide">
    <div className="admin-top"><h1>تعديل الموقع</h1><a href="/" target="_blank">فتح الموقع ↗</a></div>
    <div className="admin-tabs">{(['en', 'ar', 'more', 'content'] as const).map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'en' ? 'النصوص EN' : t === 'ar' ? 'النصوص عربي' : t === 'more' ? 'ألوان وروابط ومشاريع' : 'المحتوى والأقسام'}</button>)}</div>
    <p className="admin-hint">سيب الخانة فاضية عشان ترجع للنص الأصلي.</p>
    {tab !== 'more' && tab !== 'content' && keys(tab).map(k => <label key={k}><span>{k === 'h1a' ? 'العنوان الرئيسي: السطر الأول' : k === 'h1b' ? 'العنوان الرئيسي: السطر الملوّن' : k}</span><textarea dir={tab === 'ar' ? 'rtl' : 'ltr'} rows={def(tab, k).length > 90 ? 4 : 1} placeholder={def(tab, k)} value={d[tab][k] ?? ''} onChange={e => upd(tab, k, e.target.value)} /></label>)}
    {tab === 'more' && <>
      <h2>الألوان</h2><div className="admin-colors">{Object.keys(colorDefs).map(k => <label key={k}><span>{k}</span><input type="color" value={d.colors[k] || colorDefs[k]} onChange={e => upd('colors', k, e.target.value)} /><button onClick={() => upd('colors', k, '')}>الأصلي</button></label>)}</div>
      <h2>بيانات التواصل</h2>{Object.keys(linkDefs).map(k => <label key={k}><span>{k}</span><input dir="ltr" placeholder={linkDefs[k]} value={d.links[k] ?? ''} onChange={e => upd('links', k, e.target.value)} /></label>)}
      <h2>صفحات المشاريع (الحالة والفيديو والصور)</h2>{projects.map(p => { const m = d.projectMeta?.[p.slug] || {}; return <div className="admin-proj" key={p.slug}><b>{p.ar.title}</b>
        <select value={m.status || ''} onChange={e => setMeta(p.slug, 'status', e.target.value)}><option value="">الحالة الافتراضية ({statusText[p.status].ar})</option>{(['concept', 'design', 'building', 'done'] as const).map(s => <option key={s} value={s}>{statusText[s].ar}</option>)}</select>
        <input dir="ltr" placeholder="رابط فيديو يوتيوب (اختياري)" value={m.video || ''} onChange={e => setMeta(p.slug, 'video', e.target.value)} />
        <textarea dir="ltr" rows={3} placeholder="روابط الصور، كل رابط في سطر (مثلًا /projects/photo1.jpg)" value={(m.images || []).join('\n')} onChange={e => setMeta(p.slug, 'images', e.target.value)} />
        <label className="admin-upload">رفع صورة للمشروع <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) upload(p.slug, f); e.target.value = ''; }} /></label>
        <details className="admin-help"><summary>دراسة الحالة: المشكلة والتصميم والمكونات والكود والاختبارات (اكتب الحقيقي بس، وأي خانة فاضية مش بتظهر)</summary>
          {(['en', 'ar'] as const).map(l => <div key={l} className="admin-case"><b>{l === 'en' ? 'English' : 'عربي'}</b>{(['problem', 'design', 'components', 'code', 'tests'] as const).map(f => <textarea key={f} rows={f === 'code' ? 5 : 3} dir={l === 'ar' && f !== 'code' ? 'rtl' : 'ltr'} placeholder={({ problem: 'المشكلة', design: 'التصميم', components: 'المكونات (كل بند في سطر)', code: 'الكود', tests: 'الاختبارات والنتائج' })[f]} value={m.case?.[l]?.[f] || ''} onChange={e => setCase(p.slug, l, f, e.target.value)} />)}</div>)}
          <textarea dir="ltr" rows={3} placeholder="ملفات للتحميل: كل ملف في سطر بالشكل: العنوان|/docs/file.pdf" value={(m.files || []).map(x => `${x.title}|${x.url}`).join('\n')} onChange={e => setFiles(p.slug, e.target.value)} />
          <label className="admin-upload">رفع ملف PDF للمشروع (حتى 2.5 ميجا) <input type="file" accept="application/pdf" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const u = await sendFile('pdf', p.slug, f); if (u) setFiles(p.slug, [...(m.files || []).map(x => `${x.title}|${x.url}`), `${f.name.replace(/\.pdf$/i, '')}|${u}`].join('\n')); }} /></label></details>
        <input dir="ltr" placeholder="رابط المشروع أو GitHub (اختياري)" value={m.url || ''} onChange={e => setMeta(p.slug, 'url', e.target.value)} /></div>; })}
      <h2>مشاريع إضافية</h2>{d.projects.map((p, i) => <div className="admin-proj" key={i}><button className="del" onClick={() => setD(x => ({ ...x, projects: x.projects.filter((_, j) => j !== i) }))}>حذف المشروع</button>
        {(['en', 'ar'] as const).map(l => <div key={l}><b>{l === 'en' ? 'English' : 'عربي'}</b>{(['title', 'type', 'desc'] as const).map(f => <input key={f} dir={l === 'ar' ? 'rtl' : 'ltr'} placeholder={f === 'title' ? 'اسم المشروع' : f === 'type' ? 'النوع / التقنيات' : 'الوصف'} value={p[l][f]} onChange={e => setProj(i, q => ({ ...q, [l]: { ...q[l], [f]: e.target.value } }))} />)}</div>)}
        <input dir="ltr" placeholder="رابط المشروع (اختياري)" value={p.url} onChange={e => setProj(i, q => ({ ...q, url: e.target.value }))} /></div>)}
      <button className="button-ghost" onClick={() => setD(x => ({ ...x, projects: [...x.projects, blank()] }))}>+ إضافة مشروع</button>
    </>}
    {tab === 'content' && <>
      <h2>إظهار وإخفاء الأقسام</h2><div className="admin-colors">{([['timeline', 'رحلتي'], ['repos', 'GitHub'], ['youtube', 'يوتيوب'], ['notes', 'ملاحظات هندسية']] as const).map(([k, l]) => <label key={k}><span>{l}</span><input type="checkbox" checked={!d.hide?.[k]} onChange={e => setD(p => ({ ...p, hide: { ...(p.hide || {}), [k]: !e.target.checked } }))} /></label>)}</div>
      <h2>السيرة الذاتية (PDF)</h2><label className="admin-upload">استبدال ملف السيرة الذاتية (حتى 2.5 ميجا) <input type="file" accept="application/pdf" onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) { const u = await sendFile('cv', 'cv', f); if (u) setMsg('تم استبدال السيرة. بتظهر على الموقع بعد النشر بدقيقة.'); } }} /></label>
      <h2>رحلتي (الخط الزمني)</h2><p className="admin-hint">لو ضفت بنودًا هنا بتحل محل الافتراضية. كل بند: العنوان القصير، العنوان، الوصف.</p>
      {d.timeline.map((it, i) => <div className="admin-proj" key={i}><button className="del" onClick={() => setD(p => ({ ...p, timeline: p.timeline.filter((_, j) => j !== i) }))}>حذف البند</button>
        {(['en', 'ar'] as const).map(l => <div key={l}><b>{l === 'en' ? 'English' : 'عربي'}</b>{[0, 1, 2].map(k => <input key={k} dir={l === 'ar' ? 'rtl' : 'ltr'} placeholder={['العنوان القصير', 'العنوان', 'الوصف'][k]} value={it[l]?.[k] || ''} onChange={e => setD(p => ({ ...p, timeline: p.timeline.map((x, j) => { if (j !== i) return x; const a2 = [...(x[l] || ['', '', ''])]; a2[k] = e.target.value; return { ...x, [l]: a2 }; }) }))} />)}</div>)}</div>)}
      <button className="button-ghost" onClick={() => setD(p => ({ ...p, timeline: [...p.timeline, { en: ['', '', ''], ar: ['', '', ''] }] }))}>+ إضافة بند</button>
      <h2>ملاحظات هندسية (مدوّنة قصيرة)</h2>
      {d.notes.map((n, i) => <div className="admin-proj" key={i}><button className="del" onClick={() => setD(p => ({ ...p, notes: p.notes.filter((_, j) => j !== i) }))}>حذف الملاحظة</button><input dir="ltr" placeholder="التاريخ (مثلًا Dec 2026)" value={n.date} onChange={e => setD(p => ({ ...p, notes: p.notes.map((x, j) => j === i ? { ...x, date: e.target.value } : x) }))} />
        {(['en', 'ar'] as const).map(l => <div key={l}><b>{l === 'en' ? 'English' : 'عربي'}</b><input dir={l === 'ar' ? 'rtl' : 'ltr'} placeholder="العنوان" value={n[l].title} onChange={e => setD(p => ({ ...p, notes: p.notes.map((x, j) => j === i ? { ...x, [l]: { ...x[l], title: e.target.value } } : x) }))} /><textarea rows={3} dir={l === 'ar' ? 'rtl' : 'ltr'} placeholder="النص" value={n[l].body} onChange={e => setD(p => ({ ...p, notes: p.notes.map((x, j) => j === i ? { ...x, [l]: { ...x[l], body: e.target.value } } : x) }))} /></div>)}</div>)}
      <button className="button-ghost" onClick={() => setD(p => ({ ...p, notes: [{ date: '', en: { title: '', body: '' }, ar: { title: '', body: '' } }, ...p.notes] }))}>+ إضافة ملاحظة</button>
    </>}
    <div className="admin-save"><button className="button-ghost" onClick={preview}>معاينة قبل النشر</button><button className="button-primary" onClick={save}>حفظ ونشر</button><span>{msg}</span></div>
  </div></main>;
}
