import type { Metadata } from 'next';
import Home from './Home';
export const metadata: Metadata = { alternates: { canonical: '/', languages: { en: '/en', ar: '/ar', 'x-default': '/' } } };
export default function Page() { return <Home />; }
