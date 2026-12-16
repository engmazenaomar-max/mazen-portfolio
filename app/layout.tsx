import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';
import './enhance.css';

import { site } from '../lib/site';
const title = 'Mazen Ahmed Omar | Mechatronics Engineer';
const description = 'Mechatronics engineering student at Zagazig University exploring robotics, embedded systems, automation and intelligent engineering. Open to internships.';
export const metadata: Metadata = {
  metadataBase: new URL(site), title, description,
  keywords: ['Mazen Ahmed Omar', 'Mechatronics', 'Robotics', 'Embedded Systems', 'Automation', 'Zagazig University'],
  openGraph: { title, description, type: 'website', url: site },
  twitter: { card: 'summary_large_image', title, description },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
};
export const viewport: Viewport = { themeColor: '#070b12' };
const jsonLd = { '@context': 'https://schema.org', '@type': 'Person', name: 'Mazen Ahmed Omar', jobTitle: 'Mechatronics Engineering Student', affiliation: { '@type': 'CollegeOrUniversity', name: 'Zagazig University' }, email: 'eng.mazen.a.omar@gmail.com', image: `${site}/icon-512.png`, url: site, sameAs: ['https://www.linkedin.com/in/mazen-omar-13b0b7419', 'https://github.com/engmazenaomar-max'] };
const FONTS = 'https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800&family=Cairo:wght@400;500;600;700;800&display=swap';
const themeScript = "try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link id="gf" rel="stylesheet" href={FONTS} media="print" /><script dangerouslySetInnerHTML={{ __html: "var l=document.getElementById('gf');function f(){l.media='all'}l.sheet?f():l.addEventListener('load',f)" }} /><noscript><link rel="stylesheet" href={FONTS} /></noscript></head><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><Analytics /><SpeedInsights /></body></html>;
}
