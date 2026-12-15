import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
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
const themeScript = "try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body>{children}<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><Analytics /></body></html>;
}
