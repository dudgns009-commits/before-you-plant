import type { Citation } from '@/lib/types';
import { compactNumber, sourceTypeKo } from '@/lib/format';

export function CitationList({ citations, limit = 5 }: { citations: Citation[]; limit?: number }) {
  const rows = citations.slice(0, limit);
  if (!rows.length) {
    return <p className="muted small">이번 주에는 인용 출처 집계가 없습니다.</p>;
  }
  return (
    <ol className="cite-list" aria-label="AI 답변이 인용한 출처">
      {rows.map((c) => (
        <li key={c.domain}>
          <span className="rank-no">{c.rank}</span>
          <span className="domain">{c.domain}</span>
          <span className="type">{sourceTypeKo(c.type)}</span>
          <span className="count">{compactNumber(c.responses)}개 답변</span>
        </li>
      ))}
    </ol>
  );
}
