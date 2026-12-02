'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import Pulse from './Pulse';
import Mascot from './Mascot';
import PWA from './PWA';
import Visits from './Visits';
import ProjectVisual from './ProjectVisual';
import { projects, statusText, type Status } from '../lib/projects';
import Cursor from './Cursor';
import Gear from './Gear';
import Repos from './Repos';
import ContactForm from './ContactForm';
import { copy } from './copy';
import ov from '../content/overrides.json';
type Proj = { en: { title: string; type: string; desc: string }; ar: { title: string; type: string; desc: string }; url?: string };
const O = ov as unknown as { en: Record<string, string>; ar: Record<string, string>; colors?: Record<string, string>; links?: Record<string, string>; projects?: Proj[]; projectMeta?: Record<string, { status?: Status }> };
const L = { email: 'eng.mazen.a.omar@gmail.com', phone: '+20 102 014 9404', linkedin: 'https://www.linkedin.com/in/mazen-omar-13b0b7419', github: 'https://github.com/engmazenaomar-max', calendly: '', ...(O.links || {}) };
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Bot, Cpu, Github, Globe2, Linkedin, Mail, Menu, Phone, Radio, Sparkles, X, Zap, Copy, Eye, Moon, Sun, Lock } from 'lucide-react';

type Lang = 'en' | 'ar';
type AssistantMessage = { role: 'user' | 'assistant'; content: string };
type AssistantLocale = 'Auto' | 'English' | 'Arabic (Egyptian dialect)' | 'Arabic (Modern Standard)' | 'Arabic (Gulf dialect)' | 'Arabic (Levantine dialect)' | 'French' | 'Spanish' | 'German' | 'Turkish';
const norm = (x: string) => x.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const INTRO_EN = 'Mazen Ahmed Omar is a Mechatronics Engineering student at Zagazig University. He is into robotics, embedded systems and automation, works with Python, C++ and MATLAB, and built an Arduino autonomous car plus a MATLAB medical-nanorobot simulation. He is looking for an engineering internship. Ask me about his skills, projects or how to contact him!';
const INTRO_AR = 'مازن أحمد عمر طالب هندسة ميكاترونكس بجامعة الزقازيق. مهتم بالروبوتات والأنظمة المدمجة والأتمتة، وبيشتغل بـ Python وC++ وMATLAB، وعمل سيارة ذاتية الحركة بـ Arduino ومحاكاة نانوروبوت طبي بـ MATLAB. وبيدوّر على تدريب هندسي. اسألني عن مهاراته أو مشاريعه أو إزاي تتواصل معاه!';
const KB: { k: string[]; en: string; ar: string }[] = [
  { k: ['hi', 'hello', 'hey', 'اهلا', 'مرحبا', 'سلام', 'ازيك', 'هاي', 'صباح', 'مساء'], en: 'Hi! I’m Mezo, your guide to Mazen’s portfolio. Ask me about his skills, projects, studies or how to reach him.', ar: 'أهلًا! أنا ميزو، مرشدك في موقع مازن. اسألني عن مهاراته أو مشاريعه أو دراسته أو إزاي تتواصل معاه.' },
  { k: ['who are you', 'your name', 'انت مين', 'اسمك', 'انتي مين'], en: 'I’m Mezo, the cartoon guide of this portfolio. I answer questions about Mazen.', ar: 'أنا ميزو، الشخصية الكرتونية اللي بترشدك في موقع مازن وبجاوب عن أي حاجة تخصه.' },
  { k: ['skill', 'tool', 'python', 'matlab', 'tech', 'مهار', 'تقن', 'برمج', 'يعرف', 'بيعرف'], en: 'Mazen works with Python, C++ and MATLAB; mechatronics, robotics, embedded systems and PLC; SolidWorks and AutoCAD; Arduino, sensors and basic electronics; plus AI and machine learning.', ar: 'مازن بيشتغل بـ Python وC++ وMATLAB، وفي الميكاترونكس والروبوتات والأنظمة المدمجة وPLC، وبيستخدم SolidWorks وAutoCAD وArduino والحساسات، وعنده اهتمام بالـ AI وMachine Learning.' },
  { k: ['project', 'car', 'nano', 'arduino', 'مشروع', 'مشاريع', 'سيار', 'نانو', 'اعمال'], en: 'Two projects so far: an Arduino autonomous car, and a MATLAB simulation concept of a medical nanorobot for targeted drug delivery (a simulation, not a real medical device).', ar: 'عنده مشروعين: سيارة ذاتية الحركة بـ Arduino، ومحاكاة بـ MATLAB لنانوروبوت طبي لتوصيل الدواء (تصور محاكاة وليس جهازًا حقيقيًا).' },
  { k: ['book', 'call', 'meeting', 'احجز', 'مكالم', 'ميعاد', 'اجتماع'], en: 'You can book a call with Mazen from the “Book a call” button in the contact section.', ar: 'تقدر تحجز مكالمة مع مازن من زر "احجز مكالمة" في قسم التواصل.' },
  { k: ['contact', 'email', 'phone', 'linkedin', 'github', 'hire', 'تواصل', 'ايميل', 'رقم', 'موبايل', 'واتس', 'كلم مازن'], en: 'Reach Mazen at eng.mazen.a.omar@gmail.com or +20 102 014 9404, or via LinkedIn and GitHub.', ar: 'تقدر تتواصل مع مازن على eng.mazen.a.omar@gmail.com أو +20 102 014 9404، أو عن طريق LinkedIn وGitHub.' },
  { k: ['study', 'universit', 'educat', 'college', 'دراس', 'جامع', 'كليه', 'تعليم', 'بيدرس', 'طالب'], en: 'Mazen studies Mechatronics Engineering at Zagazig University, Faculty of Engineering.', ar: 'مازن بيدرس هندسة الميكاترونكس في كلية الهندسة، جامعة الزقازيق.' },
  { k: ['intern', 'train', 'job', 'career', 'goal', 'تدريب', 'فرصه', 'فرص', 'شغل', 'هدف', 'وظيف'], en: 'He is looking for an engineering internship or training in mechatronics, robotics, automation or embedded systems.', ar: 'بيدور على تدريب هندسي في الميكاترونكس أو الروبوتات أو الأتمتة أو الأنظمة المدمجة.' },
  { k: ['language', 'english', 'arabic', 'لغه', 'لغات', 'انجليزي'], en: 'Arabic is his native language, and his English level is B1 according to his CV.', ar: 'العربية لغته الأم، وإنجليزيته مستوى B1 حسب السيرة الذاتية.' },
  { k: ['where', 'location', 'city', 'egypt', 'فين', 'مكان', 'زقازيق', 'مصر', 'ساكن'], en: 'Mazen is based in Zagazig, Egypt.', ar: 'مازن في الزقازيق، مصر.' },
  { k: ['cv', 'resume', 'سيره', 'سي في'], en: 'You can view or download his CV using the buttons at the top of the page.', ar: 'تقدر تشوف السيرة الذاتية أو تنزلها من الأزرار في أول الصفحة.' },
  { k: ['about', 'tell me', 'introduce', 'who is', 'mazen', 'عن مازن', 'مين مازن', 'تعريف', 'نبذه', 'احكيلي', 'كلمني', 'حدثني', 'مازن'], en: INTRO_EN, ar: INTRO_AR },
];
const hit = (s: string, w: string) => /^[a-z]{1,3}$/.test(w) ? new RegExp('\\b' + w + '\\b').test(s) : s.includes(norm(w));
const faq = (q: string, ar: boolean) => {
  const s = norm(q); const e = KB.find(x => x.k.some(w => hit(s, w)));
  return e ? (ar ? e.ar : e.en) : (ar ? 'مش متأكد إني فهمت 😅 بس دي نبذة سريعة: ' + INTRO_AR : 'Not sure I got that 😅 but here is a quick intro: ' + INTRO_EN);
};
const chips = { en: ['Tell me about Mazen', 'What are his skills?', 'His projects', 'How can I contact him?'], ar: ['كلمني عن مازن', 'إيه مهاراته؟', 'مشاريعه', 'أتواصل معاه إزاي؟'] };
const allSkills = ['Python', 'C++', 'MATLAB', 'Mechatronics', 'Robotics', 'Embedded Systems', 'PLC', 'SolidWorks', 'AutoCAD', 'Arduino', 'Sensors', 'Basic Electronics', 'AI', 'Machine Learning', 'MATLAB Simulation'];
export default function Home() {
  const [lang, setLang] = useState<Lang>('en');
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [assistantLocale, setAssistantLocale] = useState<AssistantLocale>('Auto');
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState('');
  const t = { ...copy[lang], ...O[lang] } as unknown as typeof copy.en;
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [cvOpen, setCvOpen] = useState(false);
  const [toast, setToast] = useState('');
  useEffect(() => { setTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'); }, []);
  const toggleTheme = () => { const n = theme === 'light' ? 'dark' : 'light'; setTheme(n); document.documentElement.dataset.theme = n; try { localStorage.setItem('theme', n); } catch {} };
  const copyEmail = async () => { try { await navigator.clipboard.writeText(L.email); setToast(lang === 'ar' ? 'تم نسخ الإيميل ✓' : 'Email copied ✓'); } catch { setToast(L.email); } setTimeout(() => setToast(''), 2200); };
  const isAr = lang === 'ar';
  const navIds = ['about', 'skills', 'projects', 'contact'];
  useEffect(() => { const v = localStorage.getItem('lang'); if (v === 'ar' || v === 'en') setLang(v); }, []);
  useEffect(() => { document.documentElement.lang = lang; localStorage.setItem('lang', lang); }, [lang]);
  useEffect(() => {
    const bar = document.getElementById('progress'); const cl = (v: number) => Math.max(-1, Math.min(1, v));
    const sc = () => { const d = document.documentElement; if (bar) bar.style.transform = `scaleX(${scrollY / ((d.scrollHeight - innerHeight) || 1)})`; };
    const mv = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.fx');
      if (el) { const r = el.getBoundingClientRect(); el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`); }
      const p = document.querySelector<HTMLElement>('.portrait-frame');
      if (p) { const r = p.getBoundingClientRect(); p.style.transform = `perspective(900px) rotateY(${cl(((e.clientX - r.left) / r.width - .5) * 2) * 8}deg) rotateX(${-cl(((e.clientY - r.top) / r.height - .5) * 2) * 8}deg)`; }
    };
    addEventListener('scroll', sc, { passive: true }); if (!matchMedia('(pointer: coarse)').matches) addEventListener('pointermove', mv); sc();
    return () => { removeEventListener('scroll', sc); removeEventListener('pointermove', mv); };
  }, []);
  const ask = async (override?: string) => {
    const trimmed = (override ?? question).trim();
    const replyAr = assistantLocale === 'Auto' ? /[\u0600-\u06FF]/.test(trimmed) : assistantLocale.startsWith('Arabic');
    if (!trimmed || assistantLoading) return;
    const nextMessages: AssistantMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setQuestion('');
    setAssistantError('');
    setAssistantLoading(true);
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages, locale: assistantLocale === 'Auto' ? (/[\u0600-\u06FF]/.test(trimmed) ? 'Arabic (Egyptian dialect)' : 'the exact same language the visitor wrote in') : assistantLocale }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (data?.error) { setMessages([...nextMessages, { role: 'assistant', content: faq(trimmed, replyAr) }]); return; }
        throw new Error(data?.message || 'Assistant request failed.');
      }
      setMessages([...nextMessages, { role: 'assistant', content: data.answer }]);
    } catch (error) {
      setAssistantError(error instanceof Error ? error.message : (isAr ? 'حصل خطأ غير متوقع.' : 'An unexpected error occurred.'));
    } finally {
      setAssistantLoading(false);
    }
  };

  return <main dir={isAr ? 'rtl' : 'ltr'} style={{ '--cyan': O.colors?.cyan, '--teal': O.colors?.cyan, '--amber': O.colors?.amber, '--indigo': O.colors?.indigo } as React.CSSProperties}>
    <div className="noise" /><div id="progress" className="progress" /><Cursor />
    <header className="header wrap">
      <a className="brand" href="#top"><span className="brand-mark">M<span>.</span></span><span>MAZEN<span className="brand-muted"> / PORTFOLIO</span></span></a>
      <nav className="desktop-nav">{t.nav.map((n,i)=><a key={n} href={`#${navIds[i]}`}>{n}</a>)}</nav>
      <div className="header-actions"><button className="lang-btn" onClick={toggleTheme} aria-label="Toggle theme">{theme==='light'?<Moon size={15}/>:<Sun size={15}/>}</button><button className="lang-btn" onClick={()=>setLang(isAr?'en':'ar')}><Globe2 size={15}/>{isAr?'EN':'عربي'}</button><a className="header-cta" href="#contact">{isAr?'تواصل معي':'Let’s talk'} <ArrowUpRight size={15}/></a><button className="mobile-menu" aria-label="Toggle menu" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button></div>
    </header>
    {menuOpen && <nav className="mobile-nav">{t.nav.map((n,i)=><a key={n} href={`#${navIds[i]}`} onClick={()=>setMenuOpen(false)}>{n}</a>)}</nav>}

    <section className="hero wrap" id="top"><Pulse/>
      <div className="hero-grid"><div className="hero-copy">
        <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.7}} className="eyebrow"><span className="status-dot"/>{t.eyebrow}</motion.div>
        <motion.h1 initial={{opacity:0,y:25}} animate={{opacity:1,y:0}} transition={{duration:.8,delay:.12}}>{O[lang].h1a ? <>{O[lang].h1a}<br/><span>{O[lang].h1b}</span></> : t.headline}</motion.h1>
        <motion.p className="hero-intro" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.8,delay:.3}}>{t.intro}</motion.p>
        <motion.div className="hero-buttons" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.42}}><a className="button-primary" href="#projects">{t.explore}<ArrowUpRight size={17}/></a><button className="button-ghost" onClick={()=>setCvOpen(true)}><Eye size={16}/>{isAr?'عرض السيرة':'View CV'}</button><a className="button-ghost" href="/mazen-omar-cv.pdf" download>{t.resume}<ArrowDown size={16}/></a></motion.div>
        <div className="open-badge"><span className="status-dot"/>{isAr?'متاح لفرص التدريب والتعاون':'Open to internships & collaborations'}</div>
        <div className="hero-social"><a href={L.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17}/></a><a href={L.github} target="_blank" rel="noreferrer"><Github size={17}/></a><a href={`mailto:${L.email}`}><Mail size={17}/></a><span className="social-line"/><span>{t.location}</span></div>
      </div>
      <motion.div className="portrait-wrap" initial={{opacity:0,scale:.94,x:20}} animate={{opacity:1,scale:1,x:0}} transition={{duration:1,delay:.2}}>
        <div className="stage" aria-hidden="true"><span className="stage-text">MECHATRONICS</span></div><Gear/><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="portrait-glow"/><div className="portrait-frame"><Image src="/mazen-cutout.webp" alt="Mazen Ahmed Omar" fill priority sizes="(max-width: 800px) 80vw, 430px" className="portrait"/></div>
        <div className="floating-chip chip-top"><Cpu size={16}/><span>MECHATRONICS</span></div><div className="floating-chip chip-bottom"><span className="chip-pulse"/> BUILD · LEARN · CREATE</div><div className="portrait-index">01 <span>/ 04</span></div>
      </motion.div></div>
      <div className="hero-bottom"><span>{t.scroll}</span><div className="scroll-track"><span/></div><span>ZAGAZIG · EGYPT</span></div>
    </section>

    <div className="marquee" aria-hidden="true"><div>{[...allSkills,...allSkills].map((k,i)=><span key={i}>{k}</span>)}</div></div>

    <section className="section wrap about-section" id="about" data-mezo="about"><div className="section-kicker"><span>01</span>{t.aboutTag}</div><div className="about-grid"><h2>{t.aboutTitle}</h2><div className="about-content"><p>{t.about}</p><div className="education-card fx"><div className="edu-icon"><Radio size={20}/></div><div><small>{t.education}</small><strong>{t.university}</strong><span>{t.faculty}</span></div><span className="edu-arrow">↗</span></div></div></div></section>

    <section className="section skills-section" data-mezo="skills"><div className="wrap"><div className="section-kicker"><span>02</span>{t.skillsTag}</div><div className="section-heading"><h2>{t.skillsTitle}</h2><p>{t.skillsText}</p></div><div className="skills-grid">{t.groups.map((g,i)=><motion.div className="skill-card fx" key={g.title} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.2}} transition={{delay:i*.08}}><div className="skill-card-top"><span>0{i+1}</span>{i===0?<Cpu/>:i===1?<Bot/>:i===2?<Zap/>:<Sparkles/>}</div><h3>{g.title}</h3><div className="skill-tags">{g.items.map(item=><span key={item}>{item}</span>)}</div></motion.div>)}</div></div></section>

    <section className="section wrap projects-section" id="projects" data-mezo="projects"><div className="section-kicker"><span>03</span>{t.projectsTag}</div><div className="section-heading"><h2>{t.projectsTitle}</h2><p>{t.projectsText}</p></div><div className="projects-grid">
      <motion.article className="project-card fx project-arduino" data-mezo="arduino-car" initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true}}><div className="project-visual circuit-visual"><div className="circuit-grid"/><div className="circuit-ring ring-a"/><div className="circuit-ring ring-b"/><div className="robot-car"><div className="car-body"><span/><i/></div><div className="wheel wheel-a"/><div className="wheel wheel-b"/></div><span className="visual-label">AUTONOMOUS SYSTEM / 001</span></div><div className="project-info"><a className="project-more" href="/projects/arduino-car">{isAr?'التفاصيل':'Details'} →</a><div className="project-type">{t.p1type}</div><h3>{t.project1}</h3><p>{t.p1desc}</p><span className="project-number">01</span></div></motion.article>
      <motion.article className="project-card fx project-nano" data-mezo="nano-robot" initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:.12}}><div className="project-visual nano-visual"><div className="nano-grid"/><div className="nano-core"><div className="nano-core-inner"/></div>{Array.from({length:8}).map((_,i)=><span className={`nano-node node-${i+1}`} key={i}/>)}<span className="visual-label">TARGETED DELIVERY / 002</span></div><div className="project-info"><a className="project-more" href="/projects/nano-robot">{isAr?'التفاصيل':'Details'} →</a><div className="project-type">{t.p2type}</div><h3>{t.project2}</h3><p>{t.p2desc}</p><span className="project-number">02</span></div></motion.article>
    {projects.filter(x=>!['arduino-car','nano-robot'].includes(x.slug)).map((x,i)=>{const d=x[lang],st=O.projectMeta?.[x.slug]?.status||x.status;return <motion.article key={x.slug} data-mezo={x.slug} className="project-card fx" initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true}}><div className="project-visual pv-wrap"><ProjectVisual kind={x.visual}/><span className="visual-label">PROJECT / 0{i+3}</span></div><div className="project-info"><div className="project-type">{d.type}</div><h3>{d.title}</h3><p>{d.summary}</p><span className="status-pill">{statusText[st][lang]}</span><a className="project-more" href={`/projects/${x.slug}`}>{isAr?'التفاصيل':'Details'} →</a></div></motion.article>;})}
    {(O.projects||[]).map((p,i)=>{const d=p[lang]||p.en;return <article className="project-card fx" key={i}><div className="project-visual nano-visual"><div className="nano-grid"/><span className="visual-label">PROJECT / 0{i+6}</span></div><div className="project-info"><div className="project-type">{d.type}</div><h3>{d.title}</h3><p>{d.desc}</p>{p.url&&<a className="project-link" href={p.url} target="_blank" rel="noreferrer">↗</a>}</div></article>;})}
    </div></section>

    <Repos lang={lang} user={L.github.split('/').pop() || ''}/>

    <section className="objective-section" data-mezo="goal"><div className="wrap objective-inner"><div className="section-kicker"><span>04</span>{t.objectiveTag}</div><div className="objective-content"><div className="objective-symbol"><Sparkles size={30}/></div><div><h2>{t.objectiveTitle}</h2><p>{t.objective}</p></div></div></div></section>

    <section className="section wrap contact-section" id="contact" data-mezo="contact"><div className="section-kicker"><span>05</span>{t.contactTag}</div><div className="contact-grid"><div><h2>{t.contactTitle}</h2><p>{t.contactText}</p></div><div className="contact-links"><a href={`mailto:${L.email}`}><span><Mail size={19}/>{t.email}</span><strong>{L.email}<ArrowUpRight size={16}/></strong></a><button className="copy-btn" onClick={copyEmail}><Copy size={15}/>{isAr?'انسخ الإيميل':'Copy email'}</button><a href={`tel:${L.phone.replace(/[^+\d]/g,'')}`}><span><Phone size={19}/>{t.phone}</span><strong>{L.phone}<ArrowUpRight size={16}/></strong></a><a href={L.linkedin} target="_blank" rel="noreferrer"><span><Linkedin size={19}/>LinkedIn</span><strong>mazen-omar<ArrowUpRight size={16}/></strong></a><a href={L.github} target="_blank" rel="noreferrer"><span><Github size={19}/>GitHub</span><strong>engmazenaomar-max<ArrowUpRight size={16}/></strong></a></div></div><div className="book-row"><a className="button-primary" href={L.calendly || `mailto:${L.email}?subject=${encodeURIComponent('Call request')}`} target={L.calendly ? '_blank' : undefined} rel="noreferrer"><Phone size={15}/>{isAr?'احجز مكالمة':'Book a call'}</a><span>{isAr?'للتدريب أو فرص العمل أو أي تعاون':'For internships, opportunities or collaboration'}</span></div>
      <ContactForm lang={lang} email={L.email}/></section>

    <footer className="footer"><div className="wrap footer-inner"><a className="brand" href="#top"><span className="brand-mark">M<span>.</span></span><span>MAZEN<span className="brand-muted"> / PORTFOLIO</span></span></a><span>{t.footer}</span><span>© {new Date().getFullYear()} MAZEN AHMED OMAR</span><Visits lang={lang}/><a className="footer-link" href="/cv">{isAr?'نسخة للطباعة':'Print CV'}</a><PWA lang={lang}/><a href="/admin" className="owner-link" aria-label="Admin"><Lock size={12}/></a></div><div className="wrap footer-credit">{isAr?'تصميم وتطوير: مازن أحمد عمر':'Designed & built by Mazen Ahmed Omar'}</div></footer>

    <Mascot lang={lang} open={chatOpen} thinking={assistantLoading} onToggle={()=>setChatOpen(o=>!o)}/>
    <AnimatePresence>{chatOpen && <motion.div className="assistant-panel" initial={{opacity:0,y:20,scale:.94}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:16,scale:.97}} transition={{type:'spring', stiffness:260, damping:24}}>
      <div className="assistant-head"><div className="assistant-avatar"><img src="/mezo/happy.webp" alt="Mezo"/></div><div className="assistant-title"><strong>{t.assistant}</strong><small><span className="assistant-live-dot"/> {isAr?'مساعد متعدد اللغات':'Multilingual AI assistant'}</small></div><button onClick={()=>setChatOpen(false)} aria-label="Close assistant"><X size={18}/></button></div>
      <div className="assistant-controls"><label>{isAr?'لغة ولهجة الرد':'Reply language & dialect'}<select value={assistantLocale} onChange={e=>setAssistantLocale(e.target.value as AssistantLocale)}><option value="Auto">{isAr?'تلقائي (نفس لغتك)':'Auto (match my language)'}</option><option value="Arabic (Egyptian dialect)">العربية — اللهجة المصرية</option><option value="Arabic (Modern Standard)">العربية الفصحى</option><option value="Arabic (Gulf dialect)">العربية — الخليجية</option><option value="Arabic (Levantine dialect)">العربية — الشامية</option><option value="English">English</option><option value="French">Français</option><option value="Spanish">Español</option><option value="German">Deutsch</option><option value="Turkish">Türkçe</option></select></label></div>
      <div className="assistant-body">
        <div className="assistant-message">{isAr?'أهلًا! أنا مساعد مازن. اسألني عن دراسته أو مهاراته أو مشاريعه أو فرص التدريب والتواصل.':'Hi! I’m Mazen’s portfolio assistant. Ask me about his studies, skills, projects, internship interests, or contact details.'}</div>
        {messages.length===0 && <div className="assistant-chips">{chips[lang].map(c=><button key={c} onClick={()=>ask(c)}>{c}</button>)}</div>}
        {messages.map((m,i)=><div key={i} className={`assistant-message ${m.role==='assistant'?'assistant-reply':'assistant-user'}`}>{m.content}</div>)}
        {assistantLoading && <div className="assistant-message assistant-reply assistant-typing"><i/><i/><i/>{isAr?'بيكتب الرد…':'Thinking…'}</div>}
        {assistantError && <div className="assistant-error">{assistantError}</div>}
      </div>
      <form className="assistant-form" onSubmit={e=>{e.preventDefault();ask();}}><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder={t.assistantPlaceholder}/><button type="submit" disabled={assistantLoading || !question.trim()} aria-label="Send message"><ArrowUpRight size={18}/></button></form>
      <div className="assistant-foot">{isAr?'لا يختلق المساعد معلومات غير موجودة في السيرة الذاتية.':'Answers are grounded in the information published on this portfolio.'}</div>
    </motion.div>}</AnimatePresence>
    {toast && <div className="toast" role="status">{toast}</div>}
    <AnimatePresence>{cvOpen && <motion.div className="cv-modal" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setCvOpen(false)}><div className="cv-box" onClick={e=>e.stopPropagation()}><div className="cv-bar"><strong>{isAr?'السيرة الذاتية':'Curriculum Vitae'}</strong><a href="/cv">{isAr?'نسخة للطباعة':'Print version'}</a><a href="/mazen-omar-cv.pdf" download>{t.resume}</a><button onClick={()=>setCvOpen(false)} aria-label="Close"><X size={18}/></button></div><iframe src="/mazen-omar-cv.pdf#view=FitH" title="CV"/></div></motion.div>}</AnimatePresence>
  </main>;
}
