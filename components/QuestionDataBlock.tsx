import Link from 'next/link';
import type { Question, Snapshot } from '@/lib/types';
import { hasRanks, questionUrl, weekShort } from '@/lib/format';
import { TopEntries } from './TopEntries';
import { ArrowUpRight } from './Icons';

interface Props {
  question: Question | null;
  snapshot: Snapshot;
  /** 질문이 이번 주 공개되지 않았을 때 대신 보여 줄 질문 */
  fallback?: Question | null;
}

/** 장보기 항목에 붙는 GenRank.com 질문 블록: 질문 원문 · 상위 3개 · 측정 주 · 원문 링크. */
export function QuestionDataBlock({ question, snapshot, fallback }: Props) {
  if (!question) {
    return (
      <div className="q-block">
        <p className="q-label">GENRANK.COM 질문</p>
        <p className="muted">이 질문은 이번 주 공개되지 않았어요.</p>
        {fallback ? (
          <p className="small">
            대신 <Link href={`/tool/${fallback.slug}`}>{fallback.text}</Link> 결과를 보세요.
          </p>
        ) : null}
      </div>
    );
  }
  return (
    <div className="q-block">
      <p className="q-label">GENRANK.COM 질문</p>
      <p className="q-text">
        <Link href={`/tool/${question.slug}`}>{question.text}</Link>
      </p>
      {hasRanks(question) ? (
        <TopEntries entries={question.top.slice(0, 3)} />
      ) : (
        <p className="muted small">아직 첫 측정 전이에요. GenRank.com이 이 질문을 측정하면 이번 주 순위가 여기에 붙어요.</p>
      )}
      <div className="q-foot">
        <a href={question.url || questionUrl(question.slug)} target="_blank" rel="noopener noreferrer">
          GenRank.com에서 이 질문 보기 <ArrowUpRight />
        </a>
        {hasRanks(question) && <span className="week-note">{weekShort(snapshot)}</span>}
      </div>
    </div>
  );
}
