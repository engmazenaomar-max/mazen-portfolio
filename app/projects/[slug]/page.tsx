import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '../../../lib/projects';
import ProjectView from './ProjectView';
export function generateStaticParams() { return projects.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; const p = projects.find(x => x.slug === slug);
  return p ? { title: `${p.en.title} | Mazen Ahmed Omar`, description: p.en.summary, openGraph: { title: p.en.title, description: p.en.summary } } : {};
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; if (!projects.some(p => p.slug === slug)) notFound();
  return <ProjectView slug={slug} />;
}
