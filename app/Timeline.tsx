'use client';
import { motion } from 'framer-motion';
import ov from '../content/overrides.json';
const TL = (ov as unknown as { timeline?: { en: string[]; ar: string[] }[] }).timeline || [];
const ITEMS = {
  en: { h: 'My journey so far', s: 'From the first lecture to engineering projects, one step at a time.', items: [
    ['Foundation', 'Mechatronics Engineering, Zagazig University', 'Studying mechanics, electronics and programming together.'],
    ['Builder', 'Arduino autonomous car', 'My first hands-on build: hardware plus control logic.'],
    ['Explorer', 'Medical nanorobot simulation', 'MATLAB modeling and intelligent-control ideas.'],
    ['Designer', 'Green Brine, SolarLoop Nexus and a rescue drone', 'Engineering designs documented in project files, references and reports.'],
    ['Competing', 'African Clean Tech Innovation Program 2026', 'SolarLoop Nexus prepared for the Energy Transition & Decarbonization theme.'],
    ['Next', 'An engineering internship', 'Growing in mechatronics, robotics, automation and embedded systems.']] },
  ar: { h: 'رحلتي لحد دلوقتي', s: 'من أول محاضرة لمشاريع هندسية، خطوة بخطوة.', items: [
    ['الأساس', 'هندسة الميكاترونكس، جامعة الزقازيق', 'بدرس الميكانيكا والإلكترونيات والبرمجة مع بعض.'],
    ['البنّاء', 'سيارة Arduino ذاتية الحركة', 'أول تجربة عملية: عتاد ومنطق تحكم.'],
    ['المستكشف', 'محاكاة نانوروبوت طبي', 'نمذجة بـ MATLAB وأفكار تحكم ذكي.'],
    ['المصمم', 'Green Brine وSolarLoop Nexus ودرون إنقاذ', 'تصميمات هندسية موثّقة في ملفات مشاريع ومراجع وتقارير.'],
    ['المنافسة', 'African Clean Tech Innovation Program 2026', 'مشروع SolarLoop Nexus مجهّز لمحور التحول في الطاقة وخفض الانبعاثات.'],
    ['الخطوة الجاية', 'تدريب هندسي', 'أتطور في الميكاترونكس والروبوتات والأتمتة والأنظمة المدمجة.']] },
};
export default function Timeline({ lang }: { lang: 'en' | 'ar' }) {
  const d0 = ITEMS[lang], d = TL.length ? { ...d0, items: TL.map(x => (x[lang] && x[lang][0] ? x[lang] : x.en)) } : d0;
  return <section className="section wrap tl-section" data-mezo="timeline"><div className="section-heading"><h2>{d.h}</h2><p>{d.s}</p></div>
    <ol className="tl">{(d.items as string[][]).map(([k, t, s], i) => <motion.li key={k} className={`tl-item ${i % 2 ? 'alt' : ''}`} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.5 }}><span className="tl-dot" /><div className="tl-card fx"><small>{String(i + 1).padStart(2, '0')} · {k}</small><h3>{t}</h3><p>{s}</p></div></motion.li>)}</ol></section>;
}
