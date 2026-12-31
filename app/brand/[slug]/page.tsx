import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSnapshot, getEntity, entityAppearances, getCategory, getDataStatus } from '@/lib/data';
import { editionDateKo, entityUrl, formatScore, weekLine } from '@/lib/format';
import { RankDeltaView } from '@/components/RankDeltaView';
import { ArrowUpRight } from '@/components/Icons';
import { pageMetadata, absoluteUrl } from '@/lib/site';

interface Params {
  slug: string;
}

// 브랜드 슬러그에는 한글(예: '가디나')이 들어 있다. 정적 프리렌더 파일 이름이 URL 인코딩과 어긋나 404 가 나므로
// 브랜드 페이지만 요청 시 서버 렌더(SSR)한다. 첫 HTML 에 내용이 그대로 들어간다.
export const dynamic = 'force-dynamic';

function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const snapshot = getSnapshot();
  const entity = getEntity(slug);
  if (!entity) return { title: '찾을 수 없는 브랜드' };
  const { inQuestions } = entityAppearances(slug);
  const where = inQuestions.slice(0, 3).map((x) => `${x.question.text} ${x.entry.rank}위`);
  return pageMetadata({
    title: `${entity.name} — GenRank.com ${snapshot.week_label} 원예 질문 순위`,
    description: `${entity.name}이(가) GenRank.com ${snapshot.week_label}(${editionDateKo(snapshot.edition_date)} 에디션) 원예 질문에서 오른 순위. ${
      where.length ? where.join(', ') : '이번 주 공개된 원예 질문에 이름이 없습니다.'
    }. AI가 추천한 언급 순위이며 품질·판매 순위가 아닙니다.`,
    path: `/brand/${encodeURIComponent(entity.slug)}`,
    ogTitle: entity.name,
    ogSub: where.length ? `GenRank.com ${snapshot.week_label} · ${where[0]}` : `GenRank.com ${snapshot.week_label} 원예 질문`,
    type: 'article',
  });
}

export default async function BrandPage({ params }: { params: Promise<Params> }) {
  const { slug: rawSlug } = await params;
  const slug = decodeSlug(rawSlug);
  const snapshot = getSnapshot();
  const status = getDataStatus();
  const entity = getEntity(slug);
  if (!entity) notFound();
  const { inQuestions, inCategories, mentions } = entityAppearances(slug);
  const url = entity.url || entityUrl(entity.slug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Brand',
      name: entity.name,
      url: absoluteUrl(`/brand/${encodeURIComponent(entity.slug)}`),
      sameAs: url,
    },
    description: `GenRank.com ${snapshot.week_label} 원예 질문 순위에서 ${entity.name}의 순위. 출처: GenRank.com`,
  };

  return (
    <article>
      <p className="eyebrow" style={{ marginTop: 28 }}>
        GENRANK.COM 브랜드 프로필
      </p>
      <h1 style={{ marginTop: 6 }}>{entity.name}</h1>
      <div className="hero-meta">
        <span className="badge">
          {snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 측정
        </span>
        <span className="badge badge-soft">방법론 v{snapshot.methodology_version}</span>
      </div>
      <p className="lede" style={{ marginTop: 14 }}>
        AI 서비스 {snapshot.panel.length}곳의 이번 주 답에서 {entity.name}이(가) 불린 정도를 질문별로 모았습니다.
      </p>
      <p className="small muted" style={{ marginTop: 6 }}>
        GenRank.com 점수는 AI가 이 브랜드를 더 자주, 더 앞에서 언급했다는 뜻이며 품질·판매 순위가 아닙니다.
      </p>
      <p style={{ marginTop: 12 }}>
        <a href={url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
          GenRank.com에서 {entity.name} 전체 프로필 보기 <ArrowUpRight style={{ verticalAlign: '-2px' }} />
        </a>
      </p>

      <section className="section" aria-labelledby="q-heading">
        <h2 id="q-heading">원예 질문에서의 순위</h2>
        {inQuestions.length === 0 ? (
          <p className="muted">이번 주 원예 질문 상위 10개에는 들어 있지 않습니다.</p>
        ) : (
          <ul className="plain-list">
            {inQuestions.map(({ question, entry }) => (
              <li key={question.slug}>
                <div className="row-between">
                  <Link href={`/tool/${question.slug}`} style={{ fontWeight: 700, color: 'var(--soil)' }}>
                    {question.text}
                  </Link>
                  <span className="row-head tnum">
                    <strong>{entry.rank}위</strong>
                    <span className="muted small">{formatScore(entry.score)}점</span>
                    <RankDeltaView previousRank={entry.previous_rank} rank={entry.rank} />
                  </span>
                </div>
                <p className="small muted" style={{ marginTop: 2 }}>
                  {getCategory(question.category_key)?.name ?? question.category_key} · {weekLine(snapshot)} ·{' '}
                  <a href={question.url} target="_blank" rel="noopener noreferrer">
                    질문 원문
                  </a>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {inCategories.length > 0 && (
        <section className="section" aria-labelledby="c-heading">
          <h2 id="c-heading">분류 지수에서의 순위</h2>
          <ul className="plain-list">
            {inCategories.map(({ category, leader }) => (
              <li key={category.key}>
                <div className="row-between">
                  <Link href={`/c/${category.key}`} style={{ fontWeight: 700, color: 'var(--soil)' }}>
                    {category.name}
                  </Link>
                  <span className="row-head tnum">
                    <strong>{leader.rank}위</strong>
                    <span className="muted small">{formatScore(leader.score)}점</span>
                    <RankDeltaView previousRank={leader.previous_rank} rank={leader.rank} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {mentions.length > 0 && (
        <section className="section" aria-labelledby="m-heading">
          <h2 id="m-heading">AI 서비스별 언급</h2>
          {mentions.map(({ category, row }) => (
            <div key={category.key} style={{ marginTop: 14 }}>
              <p className="section-sub">
                {category.name} · 최근 4주({category.ai_mentions.window}) · 서비스마다 답변 {category.ai_mentions.denominator}개 중 언급한
                답변 수
              </p>
              <div className="table-scroll">
                <table className="matrix" style={{ minWidth: 420 }}>
                  <thead>
                    <tr>
                      {snapshot.panel.map((p) => (
                        <th scope="col" key={p.key}>
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {row.counts.map((n, i) => (
                        <td key={i} className={n === 0 ? 'zero' : undefined} style={{ textAlign: 'right' }}>
                          {n}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>
      )}

      <p className="small muted" style={{ marginTop: 30 }}>
        측정 주: {weekLine(snapshot)} · 출처: GenRank.com ·{' '}
        {status.mode === 'preview' ? '공개 페이지 기준 미리보기 스냅샷(API 동기화 대기)' : 'API 동기화 스냅샷'} ·{' '}
        <Link href="/about">데이터를 읽는 법</Link>
      </p>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
