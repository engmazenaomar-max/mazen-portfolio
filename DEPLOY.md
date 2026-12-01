# دليل النشر والتشغيل (بالعربي)

## 1) نشر الموقع على Vercel (مجانًا)
1. اعمل حساب على github.com وارفع مجلد المشروع في Repository جديد (بدون node_modules).
2. ادخل vercel.com وسجّل بحساب GitHub، واضغط **Add New → Project** واختار الـ Repository واضغط **Deploy**.
3. من **Settings → Environment Variables** ضيف المتغيرات الموجودة في `.env.example`، وبعدها اعمل **Redeploy**:
   - `ADMIN_PASSWORD`: كلمة سر لوحة التعديل (طويلة وصعبة).
   - `GITHUB_TOKEN` و`GITHUB_REPO`: عشان زر "حفظ ونشر" يحدّث الموقع لوحده (التوكن من GitHub → Settings → Developer settings → Fine-grained tokens، بصلاحية Contents: Read and write على الـ Repository ده بس).
   - `RESEND_API_KEY`: لنموذج التواصل (سجّل مجانًا على resend.com بنفس إيميلك الشخصي، ورسائل الزوار هتوصلك عليه).
   - `OPENAI_API_KEY`: اختياري، لتفعيل ردود المساعد الذكي بالـ AI.
   - `NEXT_PUBLIC_SITE_URL`: رابط موقعك الحقيقي، مثلًا `https://mazenomar.com`.

## 2) الدومين الخاص
1. اشتري الدومين من Namecheap أو Porkbun أو Cloudflare (حوالي 10 إلى 15 دولار في السنة).
2. في Vercel: **Settings → Domains → Add** واكتب الدومين، وانسخ سجلات DNS اللي هتظهرلك عند مزوّد الدومين.
3. غيّر `NEXT_PUBLIC_SITE_URL` للدومين الجديد واعمل Redeploy.

## 3) لوحة التعديل
- الرابط: `موقعك/admin` (مش ظاهر في الموقع ومخفي من جوجل).
- ادخل بكلمة السر، عدّل أي نص عربي أو إنجليزي أو ألوان أو روابط، وضيف مشاريع جديدة، واضغط **حفظ ونشر**.
- الموقع بيتحدث تلقائيًا خلال دقيقة تقريبًا. لو GitHub مش مربوط، بينزّل ملف `overrides.json` تحطه في مجلد `content` وترفعه.

## 4) إحصائيات الزيارات
في Vercel افتح تبويب **Analytics** واضغط **Enable**. هتشوف عدد الزوار والدول والأجهزة والصفحات (إحصائيات مجهولة الهوية، مش أسماء).

## 5) تحسين ظهورك في جوجل
- بعد النشر سجّل الدومين في **Google Search Console** وأرسل `موقعك/sitemap.xml`.
- صورة المشاركة بتتولد تلقائيًا، وجرّبها على LinkedIn Post Inspector.

## تشغيل محلي
`npm install` ثم `npm run dev`
