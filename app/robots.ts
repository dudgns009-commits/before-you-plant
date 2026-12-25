import type { MetadataRoute } from 'next';
import { SITE, absoluteUrl } from '@/lib/site';

/** 검색엔진 색인 허용 — noindex 도 robots 차단도 없다. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: SITE.baseUrl,
  };
}
