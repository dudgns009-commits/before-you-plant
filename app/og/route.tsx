import fs from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function loadFonts() {
  const dir = path.join(process.cwd(), 'public', 'fonts');
  const [regular, bold] = await Promise.all([
    fs.readFile(path.join(dir, 'Pretendard-Regular.otf')),
    fs.readFile(path.join(dir, 'Pretendard-Bold.otf')),
  ]);
  return [
    { name: 'Pretendard', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Pretendard', data: bold, weight: 700 as const, style: 'normal' as const },
  ];
}

function clamp(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/** 페이지별 og:image (1200×630 PNG). /og?title=…&sub=… */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const title = clamp((url.searchParams.get('title') ?? '심기 전에').trim() || '심기 전에', 70);
  const sub = clamp((url.searchParams.get('sub') ?? '이번 주 첫 장보기').trim(), 90);

  let fonts: Awaited<ReturnType<typeof loadFonts>> | undefined;
  try {
    fonts = await loadFonts();
  } catch {
    fonts = undefined;
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          background: '#F3EDE2',
          color: '#1E1B16',
          fontFamily: fonts ? 'Pretendard' : 'sans-serif',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '54px 64px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 26, fontWeight: 700, color: '#3B2A1E' }}>
          <div style={{ width: 30, height: 30, border: '3px solid #2F6B3F' }} />
          <div>심기 전에 · Before You Plant</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: title.length > 34 ? 58 : 74, fontWeight: 700, color: '#3B2A1E', lineHeight: 1.18 }}>{title}</div>
          <div style={{ fontSize: 30, color: '#5B5246', marginTop: 18 }}>{sub}</div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            borderTop: '2px dashed #3B2A1E',
            paddingTop: 18,
            fontSize: 24,
          }}
        >
          <div style={{ fontWeight: 700, color: '#3B2A1E' }}>출처: GenRank.com</div>
          <div style={{ color: '#5B5246', fontSize: 20 }}>AI가 추천한 언급 순위이며 품질·판매 순위가 아닙니다</div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts,
      headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' },
    },
  );
}
