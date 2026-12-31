import type { MetadataRoute } from 'next';
import { getSnapshot, listCategories, listQuestions, getEntities } from '@/lib/data';
import { indexableKitPaths } from '@/lib/kit';
import { absoluteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const snapshot = getSnapshot();
  const lastModified = new Date(snapshot.generated_at);
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), lastModified, changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/about'), lastModified, changeFrequency: 'monthly', priority: 0.5 },
  ];

  for (const c of listCategories()) {
    entries.push({ url: absoluteUrl(`/c/${c.key}`), lastModified, changeFrequency: 'daily', priority: 0.9 });
  }
  for (const q of listQuestions()) {
    entries.push({ url: absoluteUrl(`/tool/${q.slug}`), lastModified, changeFrequency: 'daily', priority: 0.8 });
  }
  for (const e of getEntities()) {
    entries.push({
      url: absoluteUrl(`/brand/${encodeURIComponent(e.slug)}`),
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.6,
    });
  }
  for (const p of indexableKitPaths()) {
    entries.push({
      url: absoluteUrl(`/kit/${p.crop}/${p.method}/${p.space}`),
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }
  return entries;
}
