import Link from 'next/link';
import type { QuestionTopEntry } from '@/lib/types';
import { formatScore } from '@/lib/format';
import { RankDeltaView } from './RankDeltaView';

/** AI 6곳의 답에서 이 질문에 가장 많이 언급된 브랜드 순위. 품질·판매 순위가 아니다. */
export function TopEntries({ entries, linkBrands = true }: { entries: QuestionTopEntry[]; linkBrands?: boolean }) {
  if (!entries.length) {
    return <p className="muted small">이번 주에는 공개된 순위가 없습니다.</p>;
  }
  return (
    <ol className="toplist" aria-label="GenRank.com 점수 상위 브랜드">
      {entries.map((e) => (
        <li key={`${e.rank}-${e.entity_slug}`}>
          <span className="top-rank">{e.rank}</span>
          {linkBrands ? (
            <Link className="top-name" href={`/brand/${encodeURIComponent(e.entity_slug)}`}>
              {e.name}
            </Link>
          ) : (
            <span className="top-name">{e.name}</span>
          )}
          <span className="top-score">{formatScore(e.score)}</span>
          {/* 지난주 순위 이력이 없는 브랜드에는 '—'를 반복해 붙이지 않는다. */}
          {e.previous_rank !== null && e.previous_rank !== undefined && (
            <RankDeltaView previousRank={e.previous_rank} rank={e.rank} />
          )}
        </li>
      ))}
    </ol>
  );
}
