import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSnapshot } from '@/lib/data';
import { allKitPaths, buildKit, parseCrop, parseMethod, parseSpace, parseHave, serializeHave } from '@/lib/kit';
import { editionDateKo } from '@/lib/format';
import { ShareButtons } from '@/components/ShareButtons';
import { pageMetadata, absoluteUrl } from '@/lib/site';

interface Params {
  crop: string;
  method: string;
  space: string;
}
interface Search {
  have?: string | string[];
  budget?: string;
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return allKitPaths().map((p) => ({ crop: p.crop, method: p.method, space: p.space }));
}

export async function generateMetadata({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }): Promise<Metadata> {
  const { crop: cropId, method: methodId, space: spaceId } = await params;
  const sp = await searchParams;
  const crop = parseCrop(cropId);
  const method = parseMethod(methodId);
  const space = parseSpace(spaceId);
  if (!crop || !method || !space) return { title: '찾을 수 없는 카드' };
  const snapshot = getSnapshot();
  return pageMetadata({
    title: `${crop.name} · ${method.name} · ${space.name} 장보기 카드`,
    description: `${snapshot.week_label} GenRank.com 원예 질문으로 만든 ${crop.name} · ${method.name} · ${space.name} 첫 장보기 이미지 카드. 출처: GenRank.com`,
    path: `/card/${crop.id}/${method.id}/${space.id}`,
    ogTitle: `${crop.name} · ${method.name} · ${space.name} 첫 장보기`,
    ogSub: `${snapshot.week_label} · 출처: GenRank.com`,
    noindex: sp.budget === undefined && sp.have === undefined ? false : true,
  });
}

export default async function CardPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }) {
  const { crop: cropId, method: methodId, space: spaceId } = await params;
  const sp = await searchParams;
  const crop = parseCrop(cropId);
  const method = parseMethod(methodId);
  const space = parseSpace(spaceId);
  if (!crop || !method || !space) notFound();
  const snapshot = getSnapshot();
  const have = parseHave(sp.have);
  const budget = sp.budget === '1' || sp.budget === 'true';
  const kit = buildKit(snapshot, { crop: crop.id, method: method.id, space: space.id, have, budget });

  const q = new URLSearchParams();
  const haveStr = serializeHave(have);
  if (haveStr) q.set('have', haveStr);
  if (budget) q.set('budget', '1');
  const qs = q.toString();
  const kitPath = `/kit/${crop.id}/${method.id}/${space.id}${qs ? `?${qs}` : ''}`;
  const imagePath = `/card/${crop.id}/${method.id}/${space.id}/image${qs ? `?${qs}` : ''}`;

  return (
    <article>
      <p className="eyebrow" style={{ marginTop: 28 }}>
        장보기 카드
      </p>
      <h1 style={{ marginTop: 6 }}>
        {crop.name} · {space.name}
      </h1>
      <p className="section-sub" style={{ marginTop: 8 }}>
        이미지 카드는 1200×630 PNG 입니다. 휴대폰에 저장해 장 보러 갈 때 들고 다니세요. 카드에도 측정 주와 &lsquo;출처:
        GenRank.com&rsquo;이 들어갑니다.
      </p>

      <div className="card-preview" style={{ maxWidth: 520 }}>
        <p className="card-brand">심기 전에 · 이번 주 첫 장보기</p>
        <p className="card-title">
          {crop.name} · {space.name}
        </p>
        <p className="small muted">{method.name}</p>
        <ol>
          {kit.items.map((item) => (
            <li key={item.itemId}>
              {item.title}
              {!item.required && <span className="muted small"> (선택)</span>}
            </li>
          ))}
        </ol>
        <p className="card-foot">
          {snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 측정 · 방법론 v{snapshot.methodology_version}
          <br />
          <span className="card-source">출처: GenRank.com</span> · AI가 추천한 순위이며 품질·판매 순위가 아닙니다.
        </p>
      </div>

      <div style={{ marginTop: 18 }}>
        <ShareButtons
          imageUrl={imagePath}
          fileName={`simgi-jeone-${crop.id}-${method.id}-${space.id}.png`}
          shareTitle={`${crop.name} · ${method.name} · ${space.name} 첫 장보기 — 심기 전에`}
          shareText={`${snapshot.week_label} GenRank.com 원예 질문으로 만든 이번 주 첫 장보기 목록`}
          shareUrl={absoluteUrl(kitPath)}
        />
      </div>

      <p className="small" style={{ marginTop: 12 }}>
        <Link href={kitPath}>장보기 목록으로 돌아가기</Link> ·{' '}
        <a href={imagePath} target="_blank" rel="noopener noreferrer">
          이미지 파일만 열기
        </a>
      </p>
    </article>
  );
}
