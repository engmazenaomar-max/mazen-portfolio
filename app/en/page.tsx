import type { Metadata } from 'next';
import Home from '../Home';
export const metadata: Metadata = { title: 'Mazen Ahmed Omar | Mechatronics Engineer', description: 'Mechatronics engineering student at Zagazig University exploring robotics, embedded systems, automation and intelligent engineering. Open to internships.', alternates: { canonical: '/en', languages: { en: '/en', ar: '/ar', 'x-default': '/' } } };
export default function Page() { return <Home initialLang="en" />; }
