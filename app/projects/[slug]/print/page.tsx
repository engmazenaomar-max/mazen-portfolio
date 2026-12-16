import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '../../../../lib/projects';
import PrintView from './PrintView';
export const metadata: Metadata = { robots: { index: false, follow: false } };
export function generateStaticParams() { return projects.map(p => ({ slug: p.slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; if (!projects.some(p => p.slug === slug)) notFound();
  return <PrintView slug={slug} />;
}
