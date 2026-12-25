import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE, ogPath } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.baseUrl),
  title: {
    default: `${SITE.name} — 이번 주 첫 장보기`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: SITE.name,
    title: `${SITE.name} — 이번 주 첫 장보기`,
    description: SITE.description,
    url: '/',
    images: [{ url: ogPath(SITE.name, '이번 주 첫 장보기'), width: 1200, height: 630, alt: `${SITE.name} — 이번 주 첫 장보기` }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#f3ede2',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <SiteHeader />
        <main className="shell">{children}</main>
        <div className="shell" style={{ paddingBottom: 0 }}>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
