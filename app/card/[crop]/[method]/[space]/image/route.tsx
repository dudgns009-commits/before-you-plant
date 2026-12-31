import fs from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getSnapshot } from '@/lib/data';
import { buildKit, parseCrop, parseHave, parseMethod, parseSpace } from '@/lib/kit';
import { editionDateKo } from '@/lib/format';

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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ crop: string; method: string; space: string }> },
) {
  const { crop: cropId, method: methodId, space: spaceId } = await params;
  const crop = parseCrop(cropId);
  const method = parseMethod(methodId);
  const space = parseSpace(spaceId);
  if (!crop || !method || !space) {
    return new Response('Not found', { status: 404 });
  }
  const url = new URL(request.url);
  const have = parseHave(url.searchParams.get('have'));
  const budget = url.searchParams.get('budget') === '1';
  const snapshot = getSnapshot();
  const kit = buildKit(snapshot, { crop: crop.id, method: method.id, space: space.id, have, budget });
  const fonts = await loadFonts();
  const items = kit.items.slice(0, 6);

  const titleText = `${crop.name} · ${space.name}`;
  const methodText = method.name;
  // 긴 제목(관엽식물 · 실내 책상·주방 등)과 6개 항목도 겹치지 않게 글자 크기·줄 간격을 조절한다
  const titleFont = titleText.length > 14 ? 44 : titleText.length > 11 ? 50 : 58;
  const dense = items.length >= 6;
  const rowPad = dense ? 5 : items.length === 5 ? 8 : 10;
  const itemFont = dense ? 25 : 28;
  const subFont = dense ? 16 : 18;
  const weekText = `${snapshot.week_label} · ${editionDateKo(snapshot.edition_date)} 측정 · 방법론 v${snapshot.methodology_version}${budget ? ' · 가성비 모드' : ''}`;
  const countsText = `이미 있는 것 ${kit.alreadyHave.length}가지 · GenRank 질문 ${new Set(kit.items.map((i) => i.questionSlug)).size}개`;
  const panelText = `AI 서비스 ${snapshot.panel.length}곳 측정`;
  const footNote = 'AI가 추천한 언급 순위이며 품질·판매 순위가 아닙니다. GenRank.com API v2 · genrank.com';
  const leftoverLabel = '이번 주 남은 것';
  const countUnit = '가지';
  const sourceText = '출처: GenRank.com';
  const brandText = '심기 전에 · 이번 주 첫 장보기';

  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          background: '#F3EDE2',
          color: '#1E1B16',
          fontFamily: 'Pretendard',
          display: 'flex',
          padding: '46px 56px',
          gap: '40px',
        }}
      >
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 20, fontWeight: 700, color: '#5B5246', letterSpacing: 2 }}>{brandText}</div>
          <div style={{ fontSize: titleFont, fontWeight: 700, color: '#3B2A1E', marginTop: 8, lineHeight: 1.15 }}>{titleText}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: '#2F6B3F', marginTop: 2 }}>{methodText}</div>
          <div style={{ fontSize: 20, color: '#5B5246', marginTop: 6 }}>{weekText}</div>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: dense ? 14 : 20, borderTop: '2px dashed #3B2A1E' }}>
            {items.map((item, i) => {
              const no = String(i + 1).padStart(2, '0');
              const subText = item.question ? `${item.stage} · GenRank.com 질문: ${item.question.text}` : `${item.stage} · 이번 주 미공개`;
              return (
                <div
                  key={item.itemId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    padding: `${rowPad}px 0`,
                    borderBottom: '1px dashed rgba(59,42,30,0.45)',
                    fontSize: itemFont,
                  }}
                >
                  <div style={{ width: 34, fontSize: 18, fontWeight: 700, color: '#5B5246' }}>{no}</div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ fontWeight: 700, color: '#3B2A1E', lineHeight: 1.2 }}>{item.title}</div>
                    <div style={{ fontSize: subFont, color: '#5B5246', lineHeight: 1.3 }}>{subText}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            width: 300,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderLeft: '2px dashed #3B2A1E',
            paddingLeft: 30,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#5B5246', letterSpacing: 1 }}>{leftoverLabel}</div>
            <div style={{ fontSize: 96, fontWeight: 700, color: '#2F6B3F', lineHeight: 1.05 }}>{String(kit.items.length)}</div>
            <div style={{ fontSize: 26, color: '#3B2A1E', fontWeight: 700 }}>{countUnit}</div>
            <div style={{ fontSize: 20, color: '#5B5246', marginTop: 10 }}>{countsText}</div>
            <div style={{ fontSize: 20, color: '#5B5246', marginTop: 6 }}>{panelText}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', borderTop: '2px solid #3B2A1E', paddingTop: 12 }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#3B2A1E' }}>{sourceText}</div>
            <div style={{ fontSize: 16, color: '#5B5246', marginTop: 4, lineHeight: 1.4 }}>{footNote}</div>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } },
  );
}
