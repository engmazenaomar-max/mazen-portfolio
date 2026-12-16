import type { Metadata } from 'next';
import Home from '../Home';
export const metadata: Metadata = { title: 'م. مازن أحمد عمر | مهندس ميكاترونكس', description: 'طالب هندسة ميكاترونكس بجامعة الزقازيق، مهتم بالروبوتات والأنظمة المدمجة والأتمتة والهندسة الذكية. متاح لفرص التدريب.', alternates: { canonical: '/ar', languages: { en: '/en', ar: '/ar', 'x-default': '/' } }, openGraph: { locale: 'ar_EG' } };
export default function Page() { return <Home initialLang="ar" />; }
