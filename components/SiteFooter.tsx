import Link from 'next/link';
import { getSnapshot } from '@/lib/data';
import { weekLine } from '@/lib/format';

export function SiteFooter() {
  const snapshot = getSnapshot();
  return (
    <footer className="site-footer">
      <p className="source-line">출처: GenRank.com</p>
      <p>
        AI가 추천한 순위이며 품질·판매 순위가 아닙니다. GenRank.com이 매주 AI 6곳에 물어본 답에서 브랜드가 언급된 정도를
        GenRank.com 점수로 정리한 자료를 씁니다.
      </p>
      <p className="small week-note" style={{ marginTop: 6 }}>
        기준 측정: {weekLine(snapshot)} · 측정 패널 {snapshot.panel.length}곳
        {snapshot.source === 'public_page_preview' ? ' · 공개 페이지 기준 미리보기 스냅샷(API 동기화 대기)' : ' · API 동기화 스냅샷'}
      </p>
      <nav aria-label="출처와 안내">
        <a href="https://www.genrank.com/ko-kr" target="_blank" rel="noopener noreferrer">
          GenRank.com
        </a>
        <a href="https://www.genrank.com/api/v2/docs.md" target="_blank" rel="noopener noreferrer">
          공식 API v2 문서
        </a>
        <a href="https://www.genrank.com/methodology" target="_blank" rel="noopener noreferrer">
          방법론
        </a>
        <Link href="/about">이 앱과 데이터</Link>
      </nav>
    </footer>
  );
}
