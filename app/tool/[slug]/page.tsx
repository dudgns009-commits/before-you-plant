import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSnapshot, getQuestion, getCategory, questionsByCategory, getDataStatus } from '@/lib/data';
import { countCombosForItem, itemTemplatesForQuestion, allKitPaths } from '@/lib/kit';
import { editionDateKo, formatScore, hasRanks, questionUrl } from '@/lib/format';
import { TopEntries } from '@/components/TopEntries';
import { CitationList } from '@/components/CitationList';
import { ArrowUpRight } from '@/components/Icons';
import { pageMetadata, absoluteUrl } from '@/lib/site';

interface Params {
  slug: string;
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.values(getSnapshot().questions).map((q) => ({ slug: q.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const snapshot = getSnapshot();
  const q = getQuestion(slug);
  if (!q) return { title: '찾을 수 없는 질문' };
  const top = q.top.slice(0, 3).map((t) => `${t.rank}위 ${t.name}`).join(', ');
  return pageMetadata({
    title: q.text,
    description: hasRanks(q)
      ? `GenRank.com이 ${snapshot.week_label}(${editionDateKo(snapshot.edition_date)} 에디션)에 AI ${snapshot.panel.length}곳에 물어본 질문. 상위 브랜드: ${top}. 측정 주·방법론·원문 링크 포함.`
      : `GenRank.com이 ${snapshot.week_label}에 새로 올린 원예 질문. 아직 첫 측정 전이라 이번 주 순위는 없고, 측정이 시작되면 상위 순위가 붙습니다. 질문 원문·원문 링크 포함.`,
    path: `/tool/${q.slug}`,
    ogTitle: q.text,
    ogSub: hasRanks(q)
      ? `${snapshot.week_label} · ${editionDateKo(snapshot.edition_date)} 측정 · GenRank.com`
      : `${snapshot.week_label} · 첫 측정 전 · GenRank.com`,
    type: 'article',
  });
}

export default async function ToolPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const snapshot = getSnapshot();
  const status = getDataStatus();
  const q = getQuestion(slug);
  if (!q) notFound();
  const category = getCategory(q.category_key);
  const siblings = questionsByCategory(q.category_key).filter((s) => s.slug !== q.slug);
  const uses = itemTemplatesForQuestion(q.slug);
  const qHref = q.url || questionUrl(q.slug);
  const measured = hasRanks(q);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${q.text} — GenRank.com ${snapshot.week_label} 상위 브랜드`,
    numberOfItems: q.top.length,
    itemListElement: q.top.map((t) => ({
      '@type': 'ListItem',
      position: t.rank,
      name: t.name,
      url: absoluteUrl(`/brand/${encodeURIComponent(t.entity_slug)}`),
    })),
  };
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: `${q.text} — GenRank.com ${snapshot.week_label}에서는 어떤 브랜드가 앞섰나요?`,
        acceptedAnswer: {
          '@type': 'Answer',
          text: `${editionDateKo(snapshot.edition_date)} 에디션(방법론 v${snapshot.methodology_version})에서 ${q.top
            .map((t) => `${t.rank}위 ${t.name}(${formatScore(t.score)}점)`)
            .join(', ')} 순이었습니다. 이는 AI 서비스 ${snapshot.panel.length}곳의 답에서 브랜드가 언급된 정도를 나타내는 GenRank.com 점수이며 품질·판매 순위가 아닙니다. 출처: GenRank.com`,
        },
      },
    ],
  };

  return (
    <article>
      <p className="eyebrow" style={{ marginTop: 28 }}>
        <Link href={`/c/${q.category_key}`} style={{ color: 'inherit' }}>
          {category?.name ?? q.category_key}
        </Link>{' '}
        · GENRANK.COM 질문
      </p>
      <h1 style={{ marginTop: 6 }}>{q.text}</h1>
      <div className="hero-meta">
        {measured ? (
          <>
            <span className="badge">
              {snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 측정
            </span>
            <span className="badge badge-soft">
              AI 서비스 {snapshot.panel.length}곳 · 방법론 v{snapshot.methodology_version}
            </span>
          </>
        ) : (
          <>
            <span className="badge">첫 측정 전</span>
            <span className="badge badge-soft">AI 서비스 {snapshot.panel.length}곳 · GenRank.com</span>
          </>
        )}
      </div>
      <p className="lede" style={{ marginTop: 14 }}>
        {measured
          ? `AI 서비스 ${snapshot.panel.length}곳의 이번 주 답에서 이 질문에 브랜드가 가장 많이, 가장 앞서 언급된 순서예요.`
          : 'GenRank.com에 새로 올라온 원예 질문이에요. 아직 AI 서비스 답변을 측정하기 전이라 이번 주 순위는 없고, 측정이 시작되면 여기에 상위 순위가 붙습니다.'}
      </p>
      <p className="small muted" style={{ marginTop: 6 }}>
        {measured
          ? '품질 순위나 판매 순위가 아닙니다. 점수는 같은 질문·같은 주 안에서만 비교합니다.'
          : '측정이 시작되면 품질·판매 순위가 아닌 ‘AI 답변에서 언급된 순서’로 붙습니다.'}
      </p>

      <section className="section" aria-labelledby="rank-heading">
        <h2 id="rank-heading" style={{ display: 'none' }}>
          이번 주 상위 브랜드
        </h2>
        <div className="receipt" style={{ marginTop: 8 }}>
          {measured ? (
            <TopEntries entries={q.top} />
          ) : (
            <p className="muted small" style={{ padding: '14px 0' }}>
              아직 첫 측정 전이에요. GenRank.com 주간 측정이 이 질문을 다루면 상위 순위가 여기에 붙습니다.
            </p>
          )}
        </div>
        {measured && (
          <p className="small muted" style={{ marginTop: 10 }}>
            {status.mode === 'preview'
              ? '지금은 공개 페이지에서 확인한 상위 브랜드를 싣습니다. API 키를 넣고 갱신하면 상위 10위까지 이 화면에 채워집니다.'
              : q.top.some((t) => t.previous_rank !== null)
                ? '상위 브랜드와 전주 대비 순위 변화입니다. 이력이 없는 브랜드는 변화를 표시하지 않습니다.'
                : '지난주 순위 이력이 없어 이번 주는 순위 변화를 표시하지 않습니다.'}
          </p>
        )}
        <p style={{ marginTop: 12 }}>
          <a href={qHref} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
            {measured
              ? `GenRank.com에서 이 질문 전체 보기 (${snapshot.week_label})`
              : 'GenRank.com에서 이 질문 보기'}{' '}
            <ArrowUpRight style={{ verticalAlign: '-2px' }} />
          </a>
        </p>
      </section>

      {uses.length > 0 && (
        <section className="section" aria-labelledby="uses-heading">
          <h2 id="uses-heading">&lsquo;심기 전에&rsquo; 장보기에서 쓰이는 곳</h2>
          <p className="section-sub">
            24개 조합 가운데 몇 개 조합의 장보기에 이 질문이 붙는지 봅니다.
          </p>
          <ul className="plain-list">
            {uses.map((u) => (
              <li key={u.id}>
                <div className="row-between">
                  <span>
                    <strong>{u.title}</strong>{' '}
                    <span className="muted small">
                      — {u.stage} · 조합 {countCombosForItem(u.id)}/{allKitPaths().length}개
                      {!measured && u.pendingUntilMeasured ? ' · 첫 측정 전에는 목록에 안 띄워요' : ''}
                    </span>
                  </span>
                  <Link href="/">내 장보기 만들기</Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {category && (
        <section className="section" aria-labelledby="cite-heading">
          <h2 id="cite-heading">AI는 이 답을 할 때 어디를 인용했나</h2>
          <p className="section-sub">
            {category.name} 질문의 {snapshot.week_label} 답변이 인용한 사이트 상위 5곳.
          </p>
          <CitationList citations={category.citations} limit={5} />
          <p className="small" style={{ marginTop: 8 }}>
            <a href={category.edition_url} target="_blank" rel="noopener noreferrer">
              GenRank.com에서 {category.name} {snapshot.week_label} 전체 출처 보기 <ArrowUpRight style={{ verticalAlign: '-2px' }} />
            </a>
          </p>
        </section>
      )}

      {siblings.length > 0 && (
        <section className="section" aria-labelledby="sibling-heading">
          <h2 id="sibling-heading">{category?.name ?? '같은 분류'}의 다른 질문</h2>
          <ul className="plain-list">
            {siblings.map((s) => (
              <li key={s.slug}>
                <div className="row-between">
                  <Link href={`/tool/${s.slug}`} style={{ fontWeight: 700, color: 'var(--soil)' }}>
                    {s.text}
                  </Link>
                  {s.top[0] && (
                    <span className="small muted">
                      {s.top[0].name} <span className="tnum">{formatScore(s.top[0].score)}</span>
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {measured && (
        <>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
        </>
      )}
    </article>
  );
}
