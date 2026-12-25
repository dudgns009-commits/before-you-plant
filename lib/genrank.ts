/**
 * GenRank.com API v2 서버사이드 클라이언트.
 *
 * 문서: https://www.genrank.com/api/v2/docs.md
 * - 모든 route 는 GET, `Authorization: Bearer grk_…`, `language=ko|en` 필수
 * - CORS 헤더가 없으므로 브라우저에서 직접 부르지 않는다. 이 파일은 서버(route handler / 서버 컴포넌트 / 스크립트)에서만 쓴다.
 * - 키는 process.env.GENRANK_API_KEY 에서만 읽고 로그·응답·화면에 절대 남기지 않는다.
 * - 429(RATE_LIMITED / QUOTA_EXCEEDED) · 503(UNAVAILABLE) 은 Retry-After 를 존중한다.
 *   * 분당 한도 소진 시 즉시 재시도하면 계속 거부되고 분당 카운트만 쓴다.
 *   * /questions/results 는 질문 하나를 1건으로 센다(50개 요청 = 50건).
 */

export const GENRANK_API_BASE = 'https://www.genrank.com/api/v2';

export interface GenrankError {
  code: string;
  message: string;
  status?: number;
  retryAfterSeconds?: number;
  retryAt?: string;
}

export interface GenrankResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: GenrankError;
  /** 응답 헤더에서 읽은 남은 한도(있으면) */
  quota?: {
    rateLimit?: string;
    rateRemaining?: string;
    quotaDayRemaining?: string;
    quotaMonthRemaining?: string;
  };
}

export interface GenrankRequestOptions {
  /** 밀리초. 기본 8000 */
  timeoutMs?: number;
  /** 429/503 Retry-After 가 이 값(ms) 이하일 때만 기다렸다가 재시도한다. 기본 2500 */
  maxRetryWaitMs?: number;
  maxRetries?: number;
  language?: 'ko' | 'en';
}

type QueryValue = string | number | boolean | undefined | null;

export function getApiKey(): string | null {
  const key = process.env.GENRANK_API_KEY;
  return key && key.startsWith('grk_') ? key : null;
}

function buildUrl(path: string, params: Record<string, QueryValue>): string {
  const url = new URL(`${GENRANK_API_BASE}${path.startsWith('/') ? path : `/${path}`}`);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    url.searchParams.set(k, String(v));
  }
  return url.toString();
}

export function redactKey(text: string): string {
  return text.replace(/grk_[A-Za-z0-9_-]+/g, 'grk_***');
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function genrankGet<T>(
  path: string,
  params: Record<string, QueryValue> = {},
  options: GenrankRequestOptions = {},
): Promise<GenrankResult<T>> {
  const key = getApiKey();
  const language = options.language ?? 'ko';
  if (!key) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: {
        code: 'NO_KEY',
        message:
          'GENRANK_API_KEY 가 설정되지 않았습니다. 서버 환경변수에 grk_ 키를 넣거나, data/snapshots 주간 스냅샷으로 동작합니다.',
      },
    };
  }

  const url = buildUrl(path, { ...params, language });
  const timeoutMs = options.timeoutMs ?? 8000;
  const maxRetryWaitMs = options.maxRetryWaitMs ?? 2500;
  const maxRetries = options.maxRetries ?? 2;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${key}`,
          Accept: 'application/json',
          'User-Agent': 'simgi-jeone/0.1 (GenRank.com contest entry)',
        },
        signal: controller.signal,
        // 문서: 응답은 private, max-age=60 + 강한 ETag. 짧게 캐시하고 주간 갱신 스크립트는 no-store 로 부른다.
        cache: 'no-store',
      });
      clearTimeout(timer);

      const quota = {
        rateLimit: res.headers.get('X-RateLimit-Limit') ?? undefined,
        rateRemaining: res.headers.get('X-RateLimit-Remaining') ?? undefined,
        quotaDayRemaining: res.headers.get('X-Quota-Remaining') ?? undefined,
        quotaMonthRemaining: res.headers.get('X-Quota-Month-Remaining') ?? undefined,
      };

      if (res.status === 304) {
        return { ok: true, status: 304, data: null, quota };
      }

      let body: unknown = null;
      try {
        body = await res.json();
      } catch {
        body = null;
      }

      if (res.ok && body !== null) {
        return { ok: true, status: res.status, data: body as T, quota };
      }

      const errBody = (body ?? {}) as { error?: string; code?: string; retry_after_seconds?: number; retry_at?: string };
      const retryAfterHeader = res.headers.get('Retry-After');
      const retryAfterSeconds = errBody.retry_after_seconds ?? (retryAfterHeader ? Number(retryAfterHeader) : undefined);
      const error: GenrankError = {
        code: errBody.code ?? `HTTP_${res.status}`,
        message: redactKey(errBody.error ?? `GenRank.com API 응답 오류 (HTTP ${res.status})`),
        status: res.status,
        retryAfterSeconds: Number.isFinite(retryAfterSeconds) ? retryAfterSeconds : undefined,
        retryAt: errBody.retry_at,
      };

      const retryable = res.status === 429 || res.status === 503;
      if (retryable && attempt < maxRetries && error.retryAfterSeconds !== undefined) {
        const waitMs = error.retryAfterSeconds * 1000;
        if (waitMs <= maxRetryWaitMs) {
          await sleep(waitMs + 50);
          continue;
        }
      }
      return { ok: false, status: res.status, data: null, error, quota };
    } catch (e) {
      clearTimeout(timer);
      const aborted = e instanceof Error && e.name === 'AbortError';
      const error: GenrankError = {
        code: aborted ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: aborted
          ? `GenRank.com 응답이 ${timeoutMs}ms 안에 오지 않았습니다.`
          : `GenRank.com 에 연결하지 못했습니다: ${redactKey(e instanceof Error ? e.message : String(e))}`,
      };
      if (attempt < maxRetries && !aborted) {
        await sleep(300 * (attempt + 1));
        continue;
      }
      return { ok: false, status: 0, data: null, error };
    }
  }

  return { ok: false, status: 0, data: null, error: { code: 'UNKNOWN', message: '요청을 끝내지 못했습니다.' } };
}

/* ------------------------------------------------------------------ *
 * API v2 문서(2.12.0)에 있는 21개 GET 경로를 그대로 감싼 래퍼.
 * 화면·갱신 스크립트가 쓰는 경로: runs, categories, categories/{key},
 * categories/{key}/questions, categories/{key}/rankings, categories/{key}/history,
 * categories/{key}/citations, questions/results, questions/{slug}/results,
 * questions/{slug}/history, entities/search, entities/{id}/overview, models, methodology
 * ------------------------------------------------------------------ */

export type JsonMap = Record<string, unknown>;

export const genrank = {
  // Categories (8)
  categories: (q?: string) => genrankGet<JsonMap>('/categories', { q }),
  category: (key: string) => genrankGet<JsonMap>(`/categories/${encodeURIComponent(key)}`),
  categoryRankings: (key: string, week?: string, limit = 50) =>
    genrankGet<JsonMap>(`/categories/${encodeURIComponent(key)}/rankings`, { week, limit }),
  categoryHistory: (key: string, weeks = 6, top = 10) =>
    genrankGet<JsonMap>(`/categories/${encodeURIComponent(key)}/history`, { weeks, top }),
  categoryGraph: (key: string) => genrankGet<JsonMap>(`/categories/${encodeURIComponent(key)}/graph`),
  categoryMatrix: (key: string, limit = 15) =>
    genrankGet<JsonMap>(`/categories/${encodeURIComponent(key)}/matrix`, { limit }),
  categoryQuestions: (key: string, regionId?: string) =>
    genrankGet<JsonMap>(`/categories/${encodeURIComponent(key)}/questions`, { region_id: regionId }),
  categoryCitations: (key: string, week?: string, limit = 20) =>
    genrankGet<JsonMap>(`/categories/${encodeURIComponent(key)}/citations`, { week, limit }),

  // Entities (5)
  entitySearch: (q: string, limit = 10) => genrankGet<JsonMap>('/entities/search', { q, limit }),
  entity: (id: string) => genrankGet<JsonMap>(`/entities/${encodeURIComponent(id)}`),
  entityHistory: (id: string, weeks = 26) =>
    genrankGet<JsonMap>(`/entities/${encodeURIComponent(id)}/history`, { weeks }),
  entityGraph: (id: string) => genrankGet<JsonMap>(`/entities/${encodeURIComponent(id)}/graph`),
  entityOverview: (id: string) => genrankGet<JsonMap>(`/entities/${encodeURIComponent(id)}/overview`),

  // Questions (3)
  questionResults: (slug: string, week?: string) =>
    genrankGet<JsonMap>(`/questions/${encodeURIComponent(slug)}/results`, { week }),
  questionHistory: (slug: string, weeks = 4) =>
    genrankGet<JsonMap>(`/questions/${encodeURIComponent(slug)}/history`, { weeks }),
  /** 최대 50개 질문을 한 번에. 질문 하나를 1건으로 센다(한도 주의). */
  questionsResultsBulk: (slugs: string[], updatedSince?: string) =>
    genrankGet<JsonMap>('/questions/results', { slugs: slugs.join(','), updated_since: updatedSince }),

  // Index (5)
  sources: (week?: string, scope: 'all' | 'national' | 'regional' = 'national') =>
    genrankGet<JsonMap>('/sources', { week, scope }),
  models: () => genrankGet<JsonMap>('/models'),
  methodology: () => genrankGet<JsonMap>('/methodology', {}, { language: 'ko' }),
  regions: () => genrankGet<JsonMap>('/regions'),
  runs: (weeks = 4, scope: 'national' | 'regional' = 'national') =>
    genrankGet<JsonMap>('/runs', { weeks, scope }),
};

/** /runs 응답에서 완료된 가장 최근 주(week_start)를 찾는다. */
export function latestCompletedWeek(runs: unknown): string | null {
  const list = (runs as { runs?: { week_start?: string; status?: string; language?: string | null }[] })?.runs;
  if (!Array.isArray(list)) return null;
  const done = list
    .filter((r) => r.status === 'completed' && (!r.language || r.language === 'ko') && typeof r.week_start === 'string')
    .map((r) => r.week_start as string)
    .sort();
  return done.length ? done[done.length - 1] : null;
}
