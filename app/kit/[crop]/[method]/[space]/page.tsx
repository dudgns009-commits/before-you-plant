import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSnapshot, getQuestion, getCategory } from '@/lib/data';
import {
  allKitPaths,
  buildKit,
  isSpaceAllowed,
  parseCrop,
  parseMethod,
  parseSpace,
  parseHave,
  serializeHave,
  SPACES,
} from '@/lib/kit';
import { editionDateKo, questionUrl } from '@/lib/format';
import { QuestionDataBlock } from '@/components/QuestionDataBlock';
import { CheckRow } from '@/components/CheckRow';
import { CitationList } from '@/components/CitationList';
import { ShareButtons } from '@/components/ShareButtons';
import { ArrowUpRight } from '@/components/Icons';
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

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}): Promise<Metadata> {
  const { crop: cropId, method: methodId, space: spaceId } = await params;
  const sp = await searchParams;
  const crop = parseCrop(cropId);
  const method = parseMethod(methodId);
  const space = parseSpace(spaceId);
  if (!crop || !method || !space) return { title: '찾을 수 없는 장보기' };
  const snapshot = getSnapshot();
  const budget = sp.budget === '1' || sp.budget === 'true';
  const title = `${crop.name} · ${method.name} · ${space.name} 첫 장보기`;
  const description = `${crop.name} · ${method.name} · ${space.name} 조합으로 처음 장보기를 만들 때 이번 주 목록에 남는 것. GenRank.com이 ${snapshot.week_label}에 AI ${snapshot.panel.length}곳에 물어본 원예 질문의 상위 브랜드를 단계별로 붙였습니다.`;
  return pageMetadata({
    title,
    description,
    path: `/kit/${crop.id}/${method.id}/${space.id}`,
    ogTitle: title,
    ogSub: `${snapshot.week_label} · ${editionDateKo(snapshot.edition_date)} 측정${budget ? ' · 가성비 모드' : ''}`,
  });
}

export default async function KitPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Search>;
}) {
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
  const spaceAllowed = isSpaceAllowed(method.id, space.id);

  const storageKey = `simgi-jeon:check:v1:${crop.id}:${method.id}:${space.id}:${serializeHave(have) || 'none'}:${budget ? 'budget' : 'plain'}`;
  const q = new URLSearchParams();
  const haveStr = serializeHave(have);
  if (haveStr) q.set('have', haveStr);
  if (budget) q.set('budget', '1');
  const qs = q.toString();
  const kitPath = `/kit/${crop.id}/${method.id}/${space.id}${qs ? `?${qs}` : ''}`;
  const cardPath = `/card/${crop.id}/${method.id}/${space.id}${qs ? `?${qs}` : ''}`;
  const imagePath = `${cardPath}/image`;

  const citationCategories = kit.categoryKeys.map((k) => getCategory(k)).filter(Boolean);

  return (
    <article className="receipt">
      <header className="receipt-head">
        <p className="eyebrow">이번 주 첫 장보기</p>
        <h1 className="receipt-title">
          {crop.name} · {space.name}
        </h1>
        <p className="receipt-sub">
          이번 주 필요한 것만 영수증처럼 남겼어요. 체크는 이 기기에만 저장돼요.
        </p>
        <div className="receipt-meta">
          <span className="badge">{method.name}</span>
          <span className="badge">
            {snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 측정
          </span>
          {budget && <span className="badge">가성비 모드</span>}
        </div>
        {kit.notes.map((n) => (
          <p className="notice" key={n} style={{ marginTop: 12 }}>
            {n}
          </p>
        ))}
        {!spaceAllowed && (
          <p className="small" style={{ marginTop: 8 }}>
            식물재배기는 바람과 비를 피하는 실내·베란다에 둬요. 이 조합 대신{' '}
            {SPACES.filter((s) => isSpaceAllowed(method.id, s.id)).map((s, i) => (
              <span key={s.id}>
                {i > 0 && ' · '}
                <Link href={`/kit/${crop.id}/${method.id}/${s.id}${qs ? `?${qs}` : ''}`}>{s.name}</Link>
              </span>
            ))}
            으로 보세요.
          </p>
        )}
      </header>

      <hr className="receipt-rule" />

      {kit.items.map((item, i) => (
        <CheckRow
          key={item.itemId}
          storageKey={storageKey}
          itemId={item.itemId}
          label={`${item.title} — 준비됐어요 표시`}
        >
          <div className="item-top">
            <span className="item-no">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <p className="item-stage">{item.stage}</p>
              <p className="item-title">
                {item.title}
                {!item.required && <span className="opt">선택</span>}
              </p>
              <p className="item-why">{item.why}</p>
            </div>
          </div>
          <QuestionDataBlock
            question={item.question}
            snapshot={snapshot}
            fallback={item.fallbackQuestionSlug ? getQuestion(item.fallbackQuestionSlug) : null}
          />
        </CheckRow>
      ))}

      <div className="receipt-total">
        <span>필요한 것 {kit.items.length}가지</span>
        {kit.alreadyHave.length > 0 && <span>이미 있는 것 {kit.alreadyHave.length}가지</span>}
      </div>

      {kit.alreadyHave.length > 0 && (
        <details className="fold">
          <summary>이미 있어요 — 장보기에서 뺀 것 {kit.alreadyHave.length}가지</summary>
          <div className="fold-body">
            {kit.alreadyHave.map((item) => (
              <div className="fold-item" key={item.itemId}>
                <span>
                  <strong>{item.title}</strong> <span className="muted small">— {item.stage}</span>
                </span>
                <Link href={`/tool/${item.questionSlug}`} aria-label={`${item.title}이 무엇인지 보는 질문 페이지`}>
                  질문 보기
                </Link>
              </div>
            ))}
          </div>
        </details>
      )}

      {kit.extras.length > 0 && (
        <details className="fold">
          <summary>다음에 볼 질문 {kit.extras.length}개</summary>
          <div className="fold-body">
            {kit.extras.map((item) => (
              <div className="fold-item" key={item.itemId}>
                <span>
                  <strong>{item.title}</strong> <span className="muted small">— {item.stage}</span>
                </span>
                <Link href={`/tool/${item.questionSlug}`}>질문 보기</Link>
              </div>
            ))}
          </div>
        </details>
      )}

      {citationCategories.map((cat) =>
        cat ? (
          <section className="section" key={cat.key} aria-labelledby={`cite-${cat.key}`}>
            <h2 id={`cite-${cat.key}`}>AI는 이 추천을 할 때 어디를 인용했나</h2>
            <p className="section-sub">
              {cat.name} 질문의 {snapshot.week_label} 답변이 인용한 사이트 상위 5곳.
            </p>
            <CitationList citations={cat.citations} limit={5} />
            <p className="small" style={{ marginTop: 8 }}>
              <a href={cat.edition_url} target="_blank" rel="noopener noreferrer">
                GenRank.com에서 {cat.name} {snapshot.week_label} 전체 출처 보기 <ArrowUpRight style={{ verticalAlign: '-2px' }} />
              </a>
            </p>
          </section>
        ) : null,
      )}

      <section className="share-block" aria-labelledby="share-heading">
        <h2 id="share-heading">장보기 카드로 저장·공유</h2>
        <p className="section-sub">휴대폰에 저장해 장 볼 때 들고 다니세요. 카드에도 측정 주와 출처가 들어갑니다.</p>
        <div className="card-preview" aria-hidden="true">
          <p className="card-brand">심기 전에 · 이번 주 첫 장보기</p>
          <p className="card-title">
            {crop.name} · {space.name}
          </p>
          <p className="small muted">{method.name}</p>
          <ol>
            {kit.items.map((item) => (
              <li key={item.itemId}>{item.title}</li>
            ))}
          </ol>
          <p className="card-foot">
            {snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 측정 · 방법론 v{snapshot.methodology_version}
            <br />
            <span className="card-source">출처: GenRank.com</span> · AI가 추천한 순위이며 품질·판매 순위가 아닙니다.
          </p>
        </div>
        <div style={{ marginTop: 14 }}>
          <ShareButtons
            imageUrl={imagePath}
            fileName={`simgi-jeone-${crop.id}-${method.id}-${space.id}.png`}
            shareTitle={`${crop.name} · ${method.name} · ${space.name} 첫 장보기 — 심기 전에`}
            shareText={`${snapshot.week_label} GenRank.com 원예 질문으로 만든 이번 주 첫 장보기 목록`}
            shareUrl={absoluteUrl(kitPath)}
          />
        </div>
        <p className="small" style={{ marginTop: 10 }}>
          <Link href={cardPath}>카드 페이지 열기</Link> · <Link href="/">조건 바꾸기</Link>
        </p>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: `${crop.name} · ${method.name} · ${space.name} 이번 주 첫 장보기`,
            numberOfItems: kit.items.length,
            itemListElement: kit.items.map((item, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: item.title,
              description: item.question ? `GenRank.com 질문: ${item.question.text}` : item.why,
              url: item.question ? item.question.url || questionUrl(item.questionSlug) : absoluteUrl(kitPath),
            })),
          }),
        }}
      />
    </article>
  );
}
