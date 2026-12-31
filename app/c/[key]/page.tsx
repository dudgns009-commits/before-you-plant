import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSnapshot, getCategory, questionsByCategory, getDataStatus } from '@/lib/data';
import { compactNumber, editionDateKo, formatScore, panelLabel, sourceTypeKo, weekLine } from '@/lib/format';
import { RankDeltaView } from '@/components/RankDeltaView';
import { TopEntries } from '@/components/TopEntries';
import { ArrowUpRight } from '@/components/Icons';
import { pageMetadata, absoluteUrl } from '@/lib/site';

interface Params {
  key: string;
}

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return Object.values(getSnapshot().categories).map((c) => ({ key: c.key }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { key } = await params;
  const snapshot = getSnapshot();
  const c = getCategory(key);
  if (!c) return { title: '찾을 수 없는 분류' };
  return pageMetadata({
    title: `${c.name} — GenRank.com ${snapshot.week_label} 원예 순위`,
    description: `GenRank.com ${snapshot.week_label}(${editionDateKo(snapshot.edition_date)} 에디션) ${c.name} 지수. 질문 ${c.questions_count}개·브랜드 ${c.brands_count}개. 상위 브랜드, 질문별 상위 3개, AI가 인용한 출처, AI 서비스별 언급 수.`,
    path: `/c/${c.key}`,
    ogTitle: c.name,
    ogSub: `${snapshot.week_label} · ${editionDateKo(snapshot.edition_date)} 측정 · GenRank.com`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { key } = await params;
  const snapshot = getSnapshot();
  const status = getDataStatus();
  const c = getCategory(key);
  if (!c) notFound();
  const questions = questionsByCategory(c.key);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${c.name} — GenRank.com ${snapshot.week_label} 상위 브랜드`,
    numberOfItems: c.leaders.length,
    itemListElement: c.leaders.map((l) => ({
      '@type': 'ListItem',
      position: l.rank,
      name: l.name,
      url: absoluteUrl(`/brand/${encodeURIComponent(l.entity_slug)}`),
    })),
  };

  return (
    <article>
      <p className="eyebrow" style={{ marginTop: 28 }}>
        GENRANK.COM 원예 분류
      </p>
      <h1 style={{ marginTop: 6 }}>{c.name}</h1>
      <div className="hero-meta">
        <span className="badge">
          {snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 측정
        </span>
        <span className="badge badge-soft">방법론 v{snapshot.methodology_version}</span>
        <span className="badge badge-soft">질문 {c.questions_count}개 · 브랜드 {compactNumber(c.brands_count)}개</span>
      </div>
      <p className="lede" style={{ marginTop: 14 }}>
        질문 {c.questions_count}개의 GenRank.com 점수를 합산한 지수입니다. AI 서비스 {snapshot.panel.length}곳이 이 질문들에 답할 때
        브랜드를 얼마나 자주, 앞서 언급했는지 보여 줍니다.
      </p>
      <p className="small muted" style={{ marginTop: 6 }}>
        품질·판매 순위가 아닙니다. 점수는 같은 분류·같은 주 안에서만 비교합니다.
      </p>

      <section className="section" aria-labelledby="leaders-heading">
        <h2 id="leaders-heading">이번 주 상위 10개 브랜드</h2>
        <p className="section-sub">지난주({snapshot.previous_edition.week_label}) 대비 순위 변화를 함께 표시합니다.</p>
        <ol className="toplist" style={{ borderTop: '1.5px solid var(--soil)', marginTop: 14 }}>
          {c.leaders.map((l) => (
            <li key={l.rank} style={{ gridTemplateColumns: '24px 1fr auto auto' }}>
              <span className="top-rank">{l.rank}</span>
              <Link className="top-name" href={`/brand/${encodeURIComponent(l.entity_slug)}`}>
                {l.name}
              </Link>
              <span className="top-score">{formatScore(l.score)}</span>
              <RankDeltaView previousRank={l.previous_rank} rank={l.rank} />
            </li>
          ))}
        </ol>
        <p style={{ marginTop: 12 }}>
          <a href={c.edition_url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
            GenRank.com에서 {c.name} {snapshot.week_label} 전체 순위 보기 <ArrowUpRight style={{ verticalAlign: '-2px' }} />
          </a>
        </p>
      </section>

      <section className="section" aria-labelledby="questions-heading">
        <h2 id="questions-heading">이 지수에 들어가는 질문 {questions.length}개</h2>
        <p className="section-sub">질문을 누르면 그 질문만의 상위 브랜드와 측정 주, GenRank.com 원문을 봅니다.</p>
        {questions.map((q) => (
          <div key={q.slug} className="receipt-item" style={{ gridTemplateColumns: '1fr', paddingLeft: 0, paddingRight: 0 }}>
            <p className="q-text" style={{ marginTop: 14 }}>
              <Link href={`/tool/${q.slug}`}>{q.text}</Link>
            </p>
            <TopEntries entries={q.top.slice(0, 3)} />
            <div className="q-foot">
              <a href={q.url} target="_blank" rel="noopener noreferrer">
                GenRank.com 원문 <ArrowUpRight />
              </a>
              <span className="week-note">{weekLine(snapshot)}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="section" aria-labelledby="mentions-heading">
        <h2 id="mentions-heading">AI 서비스별 언급</h2>
        <p className="section-sub">
          최근 4주({c.ai_mentions.window}) 동안 AI 서비스마다 답변 {c.ai_mentions.denominator}개 중 이 브랜드를 언급한 답변 수입니다.
          서비스마다 답하는 방식이 달라서 같은 브랜드도 언급 수가 다릅니다.
        </p>
        <div className="table-scroll">
          <table className="matrix">
            <thead>
              <tr>
                <th scope="col">브랜드</th>
                {snapshot.panel.map((p) => (
                  <th scope="col" key={p.key} title={p.detail}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {c.ai_mentions.rows.map((row) => (
                <tr key={row.entity_slug}>
                  <th scope="row">
                    <Link href={`/brand/${encodeURIComponent(row.entity_slug)}`} style={{ color: 'var(--soil)' }}>
                      {row.entity_name}
                    </Link>
                  </th>
                  {row.counts.map((n, i) => (
                    <td key={i} className={n === 0 ? 'zero' : undefined}>
                      {n}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ marginTop: 8 }}>
          표의 숫자는 GenRank.com 점수에 들어가는 가중치와 다른 원시 카운트(언급 답변 수)입니다. 측정 패널:{' '}
          {snapshot.panel.map((p) => `${panelLabel(p)} ${Math.round(p.weight * 100)}%`).join(' · ')}
        </p>
      </section>

      <section className="section" aria-labelledby="citations-heading">
        <h2 id="citations-heading">자주 인용된 출처</h2>
        <p className="section-sub">
          이 분류 질문의 답변이 {snapshot.week_label}에 인용한 사이트입니다. 숫자는 그 사이트를 인용한 답변 수입니다.
        </p>
        <ol className="cite-list">
          {c.citations.map((ci) => (
            <li key={ci.domain}>
              <span className="rank-no">{ci.rank}</span>
              <span className="domain">{ci.domain}</span>
              <span className="type">{sourceTypeKo(ci.type)}</span>
              <span className="count">{compactNumber(ci.responses)}개 답변</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="small muted" style={{ marginTop: 30 }}>
        측정 주: {weekLine(snapshot)} · 출처: GenRank.com ·{' '}
        {status.mode === 'preview' ? '공개 페이지 기준 미리보기 스냅샷(API 동기화 대기)' : 'API 동기화 스냅샷'} ·{' '}
        <Link href="/about">데이터를 읽는 법</Link>
      </p>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
