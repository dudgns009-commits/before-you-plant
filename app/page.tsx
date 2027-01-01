import Link from 'next/link';
import type { Metadata } from 'next';
import { Wizard } from '@/components/Wizard';
import { getSnapshot, listQuestions, listCategories } from '@/lib/data';
import { editionDateKo, formatScore, hasRanks } from '@/lib/format';
import { SITE, pageMetadata, absoluteUrl } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: SITE.name,
  description: SITE.description,
  path: '/',
  ogTitle: `${SITE.name} — 이번 주 첫 장보기`,
  ogSub: SITE.tagline,
});

export default function HomePage() {
  const snapshot = getSnapshot();
  const categories = listCategories();
  const questions = listQuestions();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE.name,
    alternateName: SITE.nameEn,
    url: absoluteUrl('/'),
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Web',
    inLanguage: 'ko-KR',
    description: SITE.description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
    isBasedOn: {
      '@type': 'Dataset',
      name: 'GenRank.com 원예 질문 주간 지수',
      url: 'https://www.genrank.com/ko-kr/c/products-home-garden',
      creator: { '@type': 'Organization', name: 'GenRank.com' },
      creditText: '출처: GenRank.com',
    },
  };

  const listLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `GenRank.com 원예 질문 ${questions.length}개`,
    numberOfItems: questions.length,
    itemListElement: questions.map((q, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: q.text,
      url: absoluteUrl(`/tool/${q.slug}`),
    })),
  };

  return (
    <>
      <section className="hero">
        <p className="eyebrow">첫 재배 장보기 · GenRank.com 원예 질문 {questions.length}개</p>
        <h1>무엇을 기를까, 심기 전에.</h1>
        <p className="lede">{SITE.tagline}</p>
        <div className="hero-meta">
          <span className="badge">{snapshot.week_label} · {editionDateKo(snapshot.edition_date)} 측정</span>
          <span className="badge badge-soft">AI 서비스 {snapshot.panel.length}곳 · 방법론 v{snapshot.methodology_version}</span>
        </div>
        <div className="who-when">
          <p>
            <strong>누가, 언제</strong> — 1월 첫째 주 밤 11시, 씨앗과 모종을 주문하기 전날의 첫 재배 입문자.
          </p>
          <p>
            <strong>지금은</strong> — 쇼핑몰 인기순과 블로그·유튜브를 오가며 뭘 살지 헤매요.{' '}
            <strong>심기 전에는</strong> 내 작물·재배 방식·공간에 맞는 4~6칸만 남기고, 칸마다 GenRank.com 질문과 이번 주 상위 3개
            브랜드를 붙여 줍니다.
          </p>
        </div>
      </section>

      <Wizard />

      <section className="section" aria-labelledby="week-heading">
        <h2 id="week-heading">이번 주 측정 ({snapshot.week_label})</h2>
        <ul className="plain-list">
          {categories.map((c) => (
            <li key={c.key}>
              <div className="row-between">
                <div className="row-head">
                  <Link href={`/c/${c.key}`} style={{ fontWeight: 800, color: 'var(--soil)' }}>
                    {c.name}
                  </Link>
                  <span className="muted small">
                    질문 {c.questions_count}개 · 브랜드 {c.brands_count}개
                  </span>
                </div>
                {c.leaders[0] && (
                  <span className="small muted">
                    카테고리 1위 {c.leaders[0].name}{' '}
                    <span className="tnum">{formatScore(c.leaders[0].score)}</span>
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="questions-heading">
        <h2 id="questions-heading">원예 질문 {questions.length}개</h2>
        <p className="section-sub">
          두 원예 분류의 GenRank.com 질문이에요. 누르면 그 질문의 이번 주 상위 브랜드를 봅니다. 아직 첫 측정 전인 질문은
          &lsquo;첫 측정 전&rsquo;으로 표시해요.
        </p>
        {categories.map((c) => (
          <div key={c.key} style={{ marginTop: 22 }}>
            <h3>
              <Link href={`/c/${c.key}`} style={{ color: 'var(--soil)' }}>
                {c.name}
              </Link>
            </h3>
            <ol className="plain-list">
              {questions
                .filter((q) => q.category_key === c.key)
                .map((q) => (
                  <li key={q.slug}>
                    <div className="row-between">
                      <Link href={`/tool/${q.slug}`} style={{ fontWeight: 700, color: 'var(--soil)' }}>
                        {q.text}
                      </Link>
                      {hasRanks(q) ? (
                        <span className="small muted">
                          {q.top[0].name} <span className="tnum">{formatScore(q.top[0].score)}</span>
                        </span>
                      ) : (
                        <span className="small muted">첫 측정 전</span>
                      )}
                    </div>
                  </li>
                ))}
            </ol>
          </div>
        ))}
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listLd) }} />
    </>
  );
}
