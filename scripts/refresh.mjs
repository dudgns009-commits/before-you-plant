#!/usr/bin/env node
/**
 * GenRank.com API v2 → 주간 스냅샷 갱신 스크립트.
 *
 *   GENRANK_API_KEY=grk_... npm run refresh
 *
 * - 공식 API v2(docs.md 2.12.0)만 호출한다. 사이트 HTML 은 긁지 않는다.
 * - 한도: 대회 등록 키 30/분 · 1,000/일 · 10,000/월 (일요일은 기본 한도). 요청 사이에 2.2초 쉰다.
 * - 429/503 은 Retry-After 초 만큼 기다렸다가 다시 보낸다. 429 를 즉시 재시도하면 계속 거부된다.
 * - 결과: data/snapshots/<YYYY-WW>/snapshot.json + data/snapshots/current.json
 * - 키는 저장소·로그·스냅샷 어디에도 남기지 않는다.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const BASE = 'https://www.genrank.com/api/v2';
const ROOT = process.cwd();
const SNAPSHOT_DIR = path.join(ROOT, 'data', 'snapshots');

/** 장보기에 읽는 원예 질문 13개 — 두 원예 분류의 활성 질문 전부(정원 및 원예용품 8 + 식물 및 가드닝 5). API 질문 목록과 대조한다. */
const QUESTION_SLUGS = [
  'home-garden-best-indoor-gardening',
  'home-garden-best-fertilizer-soil',
  'home-garden-best-watering-equipment-2',
  'home-garden-best-pruning-tools',
  'home-garden-best-fertilizer-soil-2',
  'budget-friendly-gardening-tools-ko',
  'home-garden-best-watering-equipment',
  'home-garden-supply-brands',
  'plants-indoor-air-quality-ko',
  'houseplants-easiest-care-ko',
  'plants-best-general-2',
  'plants-best-general-3',
  // 2026-53에 새로 열린 질문. 아직 측정 전(weeks_measured 0)이라 결과가 비어 있어도 목록에는 싣는다.
  'balcony-garden-vegetables',
];
const CATEGORY_KEYS = ['products-home-garden', 'animals-plants'];

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf-8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    if (process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}
loadEnvFile(path.join(ROOT, '.env.local'));
loadEnvFile(path.join(ROOT, '.env'));

const KEY = process.env.GENRANK_API_KEY;
const LANGUAGE = 'ko';

if (!KEY || !KEY.startsWith('grk_')) {
  console.error('[refresh] GENRANK_API_KEY(grk_...) 가 없습니다. .env.local 또는 환경변수에 넣어 주세요.');
  console.error('[refresh] 키가 없으면 앱은 이미 있는 주간 스냅샷(data/snapshots)으로 계속 동작합니다.');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let callCount = 0;

async function api(pathname, params = {}) {
  const url = new URL(`${BASE}${pathname}`);
  for (const [k, v] of Object.entries({ ...params, language: LANGUAGE })) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }
  for (let attempt = 0; attempt < 4; attempt += 1) {
    await sleep(callCount === 0 ? 0 : 2200); // 30/분 한도 안쪽으로
    callCount += 1;
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${KEY}`,
        Accept: 'application/json',
        'User-Agent': 'simgi-jeone-refresh/0.1 (GenRank.com contest entry)',
      },
    });
    if (res.status === 429 || res.status === 503) {
      const body = await res.json().catch(() => ({}));
      const wait = Number(body.retry_after_seconds ?? res.headers.get('Retry-After') ?? 30);
      const capped = Math.min(Math.max(wait, 1), 70);
      console.warn(`[refresh] ${res.status} ${body.code ?? ''} — ${capped}초 기다립니다 (${url.pathname})`);
      await sleep(capped * 1000 + 200);
      continue;
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(`${res.status} ${body.code ?? ''} ${body.error ?? ''} (${url.pathname})`);
    }
    console.log(`[refresh] ${callCount.toString().padStart(3, '0')} GET ${url.pathname}${url.search}`);
    return res.json();
  }
  throw new Error(`재시도 한도를 넘었습니다: ${pathname}`);
}

function isoWeekLabel(weekStart) {
  // GenRank.com 주간 라벨(예: week_start 2026-12-20 → 2026-52)은 그 주 월요일의 ISO 주 번호와 같다.
  const d = new Date(`${weekStart}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-${String(week).padStart(2, '0')}`;
}

function shiftDate(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function pickPanel(models) {
  // /models 응답의 models[] (model_id, name, provider, weight, ...) — API 원문 키를 그대로 보존한다.
  return (models.models ?? []).map((m) => ({
    key: m.model_id,
    name: m.name,
    detail: m.provider ? `${m.name} (${m.provider})` : m.name,
    weight: m.weight,
    model_id: m.model_id,
  }));
}

function topFromQuestionResults(result, models) {
  // /questions/{slug}/results 는 모델별 원시 카운트(cells_4w)만 준다. 공개 질문 페이지의 종합 점수·순위는
  // API 에 따로 없으므로, 여기서는 가중 언급 수(Σ weight×mentions)로 자체 정렬하고 basis 를 명시한다.
  const weights = new Map((models.models ?? []).map((m) => [m.model_id, m.weight]));
  const names = new Map((result.entities ?? []).map((e) => [e.id, e]));
  const agg = new Map();
  for (const cell of result.cells_4w?.cells ?? []) {
    const w = weights.get(cell.model_id) ?? 0;
    const cur = agg.get(cell.entity_id) ?? { weightedMentions: 0, mentions: 0, rankSum: 0, rankWeight: 0 };
    cur.weightedMentions += w * (cell.mentions ?? 0);
    cur.mentions += cell.mentions ?? 0;
    if (cell.mentions && typeof cell.mean_rank === 'number') {
      cur.rankSum += w * cell.mentions * cell.mean_rank;
      cur.rankWeight += w * cell.mentions;
    }
    agg.set(cell.entity_id, cur);
  }
  const rows = Array.from(agg.entries())
    .map(([id, v]) => ({
      id,
      slug: names.get(id)?.slug ?? id,
      name: names.get(id)?.name ?? id,
      score: Math.round(v.weightedMentions * 10) / 10,
      meanRank: v.rankWeight ? v.rankSum / v.rankWeight : null,
    }))
    .sort((a, b) => b.score - a.score || (a.meanRank ?? 99) - (b.meanRank ?? 99));
  return rows;
}

/**
 * /questions/{slug}/history 응답(points)에서 직전 주의 브랜드별 순위를 만든다.
 * - API 는 최근 실행의 이력을 모델별(data.model_id 있음) 점으로 주고, model_id 가 null 인 교차 모델 점은
 *   '모델별 셀이 저장되기 전의 실행'에만 남는다(API v2 docs). 그래서 null 행만 찾으면 최근 주는 늘 빈 값이다.
 * - 교차 모델 점(null)이 있으면 그대로 쓰고, 없으면 모델별 점을 우리 순위와 같은 규칙(모델 가중치×언급, 동점은
 *   가중 평균 순위)으로 합쳐 한 주 순위를 만든다.
 */
function previousRankMap(points, weekStart, modelWeights) {
  const map = new Map();
  const weeks = Array.from(new Set((points ?? []).map((p) => p.week_start))).sort();
  const prevWeek = weeks.filter((w) => w < weekStart).pop();
  if (!prevWeek) return map;
  const prev = (points ?? []).filter((p) => p.week_start === prevWeek);
  const crossModel = prev.filter((p) => p.model_id === null && typeof p.rank === 'number');
  if (crossModel.length) {
    for (const p of crossModel) map.set(p.entity_id, p.rank);
    return map;
  }
  const agg = new Map();
  for (const p of prev) {
    if (!p.model_id) continue;
    const w = modelWeights.has(p.model_id) ? modelWeights.get(p.model_id) : 1;
    const cur = agg.get(p.entity_id) ?? { weightedMentions: 0, rankSum: 0, rankWeight: 0 };
    if (p.mentioned) {
      cur.weightedMentions += w;
      if (typeof p.rank === 'number') {
        cur.rankSum += w * p.rank;
        cur.rankWeight += w;
      }
    }
    agg.set(p.entity_id, cur);
  }
  Array.from(agg.entries())
    .filter(([, v]) => v.weightedMentions > 0)
    .map(([id, v]) => ({
      id,
      score: v.weightedMentions,
      meanRank: v.rankWeight ? v.rankSum / v.rankWeight : Number.POSITIVE_INFINITY,
    }))
    .sort((a, b) => b.score - a.score || a.meanRank - b.meanRank)
    .forEach((row, i) => map.set(row.id, i + 1));
  return map;
}

async function main() {
  console.log('[refresh] GenRank.com API v2 주간 스냅샷 갱신 시작');

  const runs = await api('/runs', { scope: 'national', weeks: 4 });
  const completed = (runs.runs ?? [])
    .filter((r) => r.status === 'completed' && (!r.language || r.language === LANGUAGE))
    .map((r) => r.week_start)
    .sort();
  if (!completed.length) throw new Error('/runs 에 완료된 한국어 주간 실행이 없습니다.');
  const weekStart = completed[completed.length - 1];
  const weekLabel = isoWeekLabel(weekStart);
  console.log(`[refresh] 최신 완료 주: ${weekLabel} (week_start ${weekStart})`);

  const methodology = await api('/methodology');
  const models = await api('/models', { scope: 'national' });
  const panel = pickPanel(models);
  const modelWeights = new Map((models.models ?? []).map((m) => [m.model_id, m.weight ?? 0]));

  const categories = {};
  const questions = {};
  const slugToCategory = {};

  for (const key of CATEGORY_KEYS) {
    const detail = await api(`/categories/${key}`);
    const cat = detail.category ?? {};
    const qs = await api(`/categories/${key}/questions`, { limit: 200 });
    for (const q of qs.questions ?? []) slugToCategory[q.slug] = key;
    categories[key] = {
      key,
      name: cat.name_ko ?? key,
      name_en: cat.name_en ?? key,
      questions_count: cat.questions ?? (qs.questions ?? []).length,
      brands_count: cat.brands ?? 0,
      url: `https://www.genrank.com/ko-kr/c/${key}`,
      edition_url: `https://www.genrank.com/ko-kr/w/${weekLabel}/c/${key}`,
      leaders: [],
      citations: [],
      ai_mentions: { window: '', denominator: 0, rows: [] },
      _questions: (qs.questions ?? []).map((q) => ({ slug: q.slug, text: q.text, status: q.status, categories: q.categories })),
    };
  }

  // 질문 13개: 슬러그가 API 질문 목록에 있는지 대조
  const available = [];
  for (const slug of QUESTION_SLUGS) {
    const catKey = CATEGORY_KEYS.find((k) => categories[k]._questions.some((q) => q.slug === slug));
    if (!catKey) {
      console.warn(`[refresh] 경고: 질문 슬러그 ${slug} 를 API 질문 목록에서 찾지 못했습니다(비활성/개명 가능).`);
      continue;
    }
    available.push({ slug, catKey, text: categories[catKey]._questions.find((q) => q.slug === slug).text });
  }

  // 질문별 결과(50개까지 한 번에, 질문 하나를 1건으로 셈)
  const bulk = await api('/questions/results', { slugs: available.map((q) => q.slug).join(',') });
  const bulkBySlug = new Map((bulk.results ?? []).map((r) => [r.question.slug, r]));

  for (const info of available) {
    const result = bulkBySlug.get(info.slug);
    const top = result ? topFromQuestionResults(result, models).slice(0, 10) : [];
    // 새로 열려 아직 한 번도 측정되지 않은 질문은 /questions/results 가 week_start·셀 없이 돌아온다.
    // 그런 질문은 top 을 비우고 week_start·methodology_version 을 null 로 두어 '첫 측정 전'임을 스냅샷에 남긴다.
    const measured = Boolean(result?.week_start);
    // 전주 대비: 질문 이력(2주)에서 직전 주 순위를 찾는다(교차 모델 점이 없으면 모델별 점을 합산).
    let prevMap = new Map();
    if (measured) {
      try {
        const hist = await api(`/questions/${info.slug}/history`, { weeks: 2 });
        prevMap = previousRankMap(hist.points ?? [], weekStart, modelWeights);
      } catch (e) {
        console.warn(`[refresh] ${info.slug} 이력 조회 실패: ${e.message}`);
      }
    }
    questions[info.slug] = {
      slug: info.slug,
      text: result?.question?.text ?? info.text,
      category_key: info.catKey,
      url: `https://www.genrank.com/ko-kr/q/${info.slug}`,
      status: result?.question?.status ?? 'active',
      slug_status: 'api_verified',
      top: measured
        ? top.map((t, i) => ({
            rank: i + 1,
            name: t.name,
            entity_slug: t.slug,
            score: t.score,
            previous_rank: prevMap.get(t.id) ?? null,
          }))
        : [],
      score_basis: 'api_cells_4w_weighted_mentions (자체 계산: Σ 모델 가중치×언급 수, 동점은 평균 순위)',
      week_start: measured ? result.week_start : null,
      methodology_version: measured ? result.methodology_version ?? methodology.current?.version ?? null : null,
    };
  }

  // 카테고리: 순위(전주 대비), 인용 출처, AI 서비스별 언급
  for (const key of CATEGORY_KEYS) {
    const rankings = await api(`/categories/${key}/rankings`, { week: weekStart, limit: 10 });
    categories[key].leaders = (rankings.rankings ?? []).slice(0, 10).map((r) => ({
      rank: r.rank,
      name: r.name,
      entity_slug: r.slug,
      score: r.score,
      previous_rank: r.previous_rank ?? null,
    }));

    const citations = await api(`/categories/${key}/citations`, { week: weekStart, limit: 10, urls: 0 });
    categories[key].citations = (citations.domains ?? []).map((d, i) => ({
      rank: i + 1,
      domain: d.domain,
      type: d.type ?? 'other',
      responses: d.responses ?? 0,
    }));

    const matrix = await api(`/categories/${key}/matrix`, { limit: 15 });
    const surfaces = matrix.surfaces ?? [];
    const rows = (matrix.rows ?? []).map((row) => {
      const byModel = new Map((row.cells ?? []).map((c) => [c.model_id, c.mentions ?? 0]));
      return {
        entity_name: row.name,
        entity_slug: row.slug,
        counts: surfaces.map((s) => byModel.get(s.model_id) ?? 0),
      };
    });
    const trials = (matrix.rows ?? [])[0]?.cells?.[0]?.trials ?? 0;
    categories[key].ai_mentions = {
      window: matrix.window ? `${matrix.window.from_week} ~ ${matrix.window.to_week}` : '',
      denominator: trials,
      rows,
    };
    if (surfaces.length && panel.length && surfaces.length !== panel.length) {
      console.warn(`[refresh] ${key} matrix 표면 수(${surfaces.length})와 /models 패널 수(${panel.length})가 다릅니다.`);
    }
    delete categories[key]._questions;
  }

  // 질문 13개 중 API 에서 못 찾은 슬러그가 있으면 경고만 하고 스냅샷에는 있는 것만 싣는다.
  const covered = Object.keys(questions).length;
  if (covered < QUESTION_SLUGS.length) {
    console.warn(`[refresh] 질문 ${QUESTION_SLUGS.length}개 중 ${covered}개만 채웠습니다.`);
  }

  const previousWeekStart = shiftDate(weekStart, -7);
  const snapshot = {
    schema: 'genrank-kit-snapshot@1',
    source: 'api',
    source_note:
      'GenRank.com API v2(문서 2.12.0)에서 scripts/refresh.mjs 가 만든 주간 스냅샷입니다. 질문별 상위 브랜드 점수(score)는 API 원시 카운트(cells_4w)로 계산한 자체 정렬입니다 — GenRank.com 공개 질문 점수와 다를 수 있고, 분류 순위(leaders)는 API rankings 의 공식 값입니다.',
    verified_at: new Date().toISOString().slice(0, 10),
    generated_at: new Date().toISOString(),
    language: LANGUAGE,
    week_start: weekStart,
    previous_week_start: previousWeekStart,
    week_label: weekLabel,
    edition_date: weekStart,
    previous_edition: { week_label: isoWeekLabel(previousWeekStart), methodology_version: 'unknown' },
    methodology_version: methodology.current?.version ?? 'unknown',
    panel_note: 'GenRank.com /models?language=ko 응답의 측정 패널. key 는 API model_id 입니다.',
    panel,
    categories,
    questions,
    notes: [
      '점수(score)는 같은 질문·같은 주 안에서만 비교하는 값입니다. AI가 그 브랜드를 더 자주, 더 앞에서 언급했다는 뜻이며 품질·판매 순위가 아닙니다.',
      '출처: GenRank.com',
    ],
  };

  const outDir = path.join(SNAPSHOT_DIR, weekLabel);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'snapshot.json'), `${JSON.stringify(snapshot, null, 2)}\n`, 'utf-8');
  const pointer = {
    schema: 'genrank-snapshot-pointer@1',
    current: weekLabel,
    file: `data/snapshots/${weekLabel}/snapshot.json`,
    week_start: weekStart,
    updated_at: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(SNAPSHOT_DIR, 'current.json'), `${JSON.stringify(pointer, null, 2)}\n`, 'utf-8');
  console.log(`[refresh] 완료: data/snapshots/${weekLabel}/snapshot.json (${callCount}회 호출)`);
}

main().catch((e) => {
  console.error(`[refresh] 실패: ${e instanceof Error ? e.message : String(e)}`);
  console.error('[refresh] 기존 스냅샷은 그대로 남아 있어 앱은 지난 측정 기준으로 계속 동작합니다.');
  process.exit(1);
});
