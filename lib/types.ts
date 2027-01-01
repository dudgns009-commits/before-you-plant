/** GenRank.com 공개 응답 구조(API v2 docs.md)를 화면용으로 다듬은 스냅샷 타입. */

export interface PanelModel {
  /** 화면 표시용 로컬 키. API 의 model_id(예: openai/...)는 /models 응답으로 확정한다. */
  key: string;
  name: string;
  detail: string;
  weight: number;
}

export interface QuestionTopEntry {
  rank: number;
  name: string;
  entity_slug: string;
  /** GenRank.com 점수(상한 없는 가중 합). 같은 질문·같은 주 안에서만 비교한다. */
  score: number;
  /** 지난 에디션(2026-51주)에서의 순위. 없거나 비교 불가면 null. */
  previous_rank: number | null;
}

export interface Question {
  slug: string;
  text: string;
  category_key: string;
  url: string;
  status: 'active' | 'retired';
  /** 'public_question_url_verified_api_pending' = 공개 질문 URL 에서 확인, API 첫 호출로 재확인 필요 */
  slug_status: string;
  top: QuestionTopEntry[];
  /** 이 질문을 측정한 주의 시작일(YYYY-MM-DD). 새로 열려 아직 측정 전인 질문은 null 이고 top 이 빈다. */
  week_start?: string | null;
  methodology_version?: string | null;
}

export interface CategoryLeader {
  rank: number;
  name: string;
  entity_slug: string;
  score: number;
  previous_rank: number | null;
}

export interface Citation {
  rank: number;
  domain: string;
  type: string;
  responses: number;
}

export interface MentionRow {
  entity_name: string;
  entity_slug: string;
  /** panel 과 같은 순서(chatgpt, naver_ai_briefing, claude, gemini, google_ai_overview, naver_ai_tab) */
  counts: number[];
}

export interface Category {
  key: string;
  name: string;
  name_en: string;
  questions_count: number;
  brands_count: number;
  url: string;
  edition_url: string;
  leaders: CategoryLeader[];
  citations: Citation[];
  ai_mentions: {
    window: string;
    denominator: number;
    rows: MentionRow[];
  };
}

export interface Snapshot {
  schema: string;
  source: 'public_page_preview' | 'api';
  source_note: string;
  verified_at: string;
  generated_at: string;
  language: string;
  /** 일요일(KST)이 시작하는 주의 날짜 YYYY-MM-DD */
  week_start: string;
  previous_week_start: string;
  week_label: string;
  edition_date: string;
  previous_edition: { week_label: string; methodology_version: string; note?: string };
  methodology_version: string;
  panel_note?: string;
  panel: PanelModel[];
  categories: Record<string, Category>;
  questions: Record<string, Question>;
  notes?: string[];
}

/** 질문·카테고리 순위표에서 파생한 브랜드(엔티티) 화면용 모델 */
export interface Entity {
  slug: string;
  name: string;
  /** GenRank.com 브랜드 페이지 주소 */
  url: string;
  categories: string[];
  questionSlugs: string[];
}

export interface RankDelta {
  kind: 'up' | 'down' | 'same' | 'new' | 'none';
  label: string;
  ariaLabel: string;
}
