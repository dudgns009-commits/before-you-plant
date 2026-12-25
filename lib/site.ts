import type { Metadata } from 'next';

export const SITE = {
  name: '심기 전에',
  nameEn: 'Before You Plant',
  /** 첫 화면 한 줄 소개 */
  tagline: '무엇을 기를지 고르면, AI 6곳이 추천한 원예 도구만 장바구니에 남습니다.',
  description:
    '작물·공간·이미 가진 도구를 고르면 GenRank.com이 매주 AI 6곳에 물어본 원예 질문의 답으로 이번 주 첫 장보기 체크리스트를 만들어 주는 웹앱. 모든 수치에 측정 주와 GenRank.com 원문 링크가 붙습니다.',
  /** 배포 주소. Vercel 배포 후 NEXT_PUBLIC_SITE_URL 로 실제 주소를 넣는다(현재 값은 자리표시자). */
  baseUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://simgi-jeone.vercel.app').replace(/\/+$/, ''),
};

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE.baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** 페이지별 og:image 주소 (app/og/route.tsx 가 1200×630 PNG 를 만든다) */
export function ogPath(title: string, sub?: string): string {
  const q = new URLSearchParams({ title });
  if (sub) q.set('sub', sub);
  return `/og?${q.toString()}`;
}

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  ogTitle?: string;
  ogSub?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}

export function pageMetadata({ title, description, path, ogTitle, ogSub, type = 'website', noindex }: PageMetaInput): Metadata {
  const fullTitle = title === SITE.name ? title : `${title} · ${SITE.name}`;
  const image = ogPath(ogTitle ?? title, ogSub);
  return {
    title: title === SITE.name ? { absolute: SITE.name } : title,
    description,
    alternates: { canonical: path },
    robots: noindex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type,
      locale: 'ko_KR',
      siteName: SITE.name,
      title: fullTitle,
      description,
      url: path,
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}
