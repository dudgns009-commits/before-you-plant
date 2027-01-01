import type { PanelModel, Question, RankDelta, Snapshot } from './types';

export const GENRANK_ORIGIN = 'https://www.genrank.com';

/** 이번 주 순위가 실려 있는 질문인지. 새로 열려 아직 첫 측정 전인 질문은 top 이 비어 있다. */
export function hasRanks(q: Pick<Question, 'top'>): boolean {
  return q.top.length > 0;
}

/** GenRank.com 브랜드(엔티티) 페이지 주소. 공개 페이지의 /ko-kr/e/<slug> 형식을 따른다. */
export function entityUrl(slug: string): string {
  return `${GENRANK_ORIGIN}/ko-kr/e/${encodeURIComponent(slug)}`;
}

export function questionUrl(slug: string): string {
  return `${GENRANK_ORIGIN}/ko-kr/q/${slug}`;
}

export function formatScore(score: number): string {
  return score.toFixed(1);
}

/** 측정 주 표기: "2026-52주 · 2026-12-20 에디션 · 방법론 v7.2" */
export function weekLine(snapshot: Snapshot): string {
  return `${snapshot.week_label} · ${snapshot.edition_date} 에디션 · 방법론 v${snapshot.methodology_version}`;
}

/** 질문 블록 곁에 붙이는 짧은 측정 표기 — 전체 측정 주·방법론은 페이지 하단 기준 측정에 한 번만 쓴다. */
export function weekShort(snapshot: Snapshot): string {
  return `${snapshot.week_label} 측정`;
}

export function editionDateKo(isoDate: string): string {
  const [, m, d] = isoDate.split('-');
  if (!m || !d) return isoDate;
  return `${Number(m)}월 ${Number(d)}일`;
}

export function weekStartKo(snapshot: Snapshot): string {
  const [y, m, day] = snapshot.week_start.split('-');
  return `${y}년 ${Number(m)}월 ${Number(day)}일`;
}

/** previous_rank → rank 변화. null 이면 지난주와 비교할 순위 이력이 없다는 뜻이라 변화 없이 '—'로 둔다. */
export function rankDelta(previousRank: number | null | undefined, rank: number): RankDelta {
  if (previousRank === null || previousRank === undefined) {
    return { kind: 'none', label: '—', ariaLabel: '지난주 순위 이력 없음' };
  }
  if (previousRank === rank) {
    return { kind: 'same', label: '—', ariaLabel: `지난주와 같은 ${rank}위` };
  }
  if (rank < previousRank) {
    const d = previousRank - rank;
    return { kind: 'up', label: `▲${d}`, ariaLabel: `지난주 ${previousRank}위에서 ${d}계단 올라 ${rank}위` };
  }
  const d = rank - previousRank;
  return { kind: 'down', label: `▼${d}`, ariaLabel: `지난주 ${previousRank}위에서 ${d}계단 내려 ${rank}위` };
}

const SOURCE_TYPE_KO: Record<string, string> = {
  portal: '포털',
  social: '소셜',
  community: '커뮤니티',
  directory: '디렉터리',
  shopping: '쇼핑',
  media: '언론',
  reference: '참고자료',
  public: '공공',
  other: '그 외',
};

export function sourceTypeKo(type: string): string {
  return SOURCE_TYPE_KO[type] ?? '그 외';
}

export function percent(weight: number): string {
  return `${Math.round(weight * 100)}%`;
}

/** 측정 패널 표시 이름 — API 스냅샷의 detail 이 이미 '이름 (제공사)' 이라 이름을 겹쳐 쓰지 않는다. */
export function panelLabel(p: PanelModel): string {
  return p.detail && p.detail.includes(p.name) ? p.detail : `${p.name}(${p.detail})`;
}

export function compactNumber(n: number): string {
  return n.toLocaleString('ko-KR');
}
