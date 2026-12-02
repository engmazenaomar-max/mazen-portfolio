import type { MetadataRoute } from 'next';
import { projects } from '../lib/projects';
import { site } from '../lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site, lastModified: new Date(), changeFrequency: 'monthly', priority: 1 }, { url: `${site}/cv`, changeFrequency: 'monthly', priority: 0.5 }, ...projects.map(p => ({ url: `${site}/projects/${p.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 }))];
}
