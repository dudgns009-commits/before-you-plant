import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type { Entity, Question, Snapshot } from './types';
import { entityUrl, questionUrl } from './format';

const SNAPSHOT_ROOT = path.join(process.cwd(), 'data', 'snapshots');

let cached: Snapshot | null = null;
let cachedPointerKey = '';

function readJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
}

function pointerFile(): { current: string; file: string } {
  return readJson<{ current: string; file: string }>(path.join(SNAPSHOT_ROOT, 'current.json'));
}

/**
 * 주간 스냅샷 로더.
 * - 기본: data/snapshots/current.json 이 가리키는 스냅샷
 * - GENRANK_SNAPSHOT_WEEK(YYYY-MM-DD, week_start) 가 있으면 그 주의 스냅샷
 * 응답은 fs 에서만 읽으므로 방문자 폭증에도 GenRank.com API 를 호출하지 않는다.
 */
export function getSnapshot(): Snapshot {
  const pointer = pointerFile();
  let file = pointer.file;
  const wantedWeek = process.env.GENRANK_SNAPSHOT_WEEK;
  if (wantedWeek) {
    const dirs = fs
      .readdirSync(SNAPSHOT_ROOT, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    for (const d of dirs) {
      const f = path.join(SNAPSHOT_ROOT, d, 'snapshot.json');
      if (!fs.existsSync(f)) continue;
      const snap = readJson<Snapshot>(f);
      if (snap.week_start === wantedWeek || snap.week_label === wantedWeek) {
        file = path.relative(process.cwd(), f);
        break;
      }
    }
  }
  const key = `${file}:${pointer.current}`;
  if (cached && cachedPointerKey === key) return cached;
  const snapshot = readJson<Snapshot>(path.join(process.cwd(), file));
  cached = snapshot;
  cachedPointerKey = key;
  return snapshot;
}

export function listCategories(): Snapshot['categories'][string][] {
  return Object.values(getSnapshot().categories);
}

export function getCategory(key: string) {
  return getSnapshot().categories[key] ?? null;
}

export function listQuestions(): Question[] {
  return Object.values(getSnapshot().questions);
}

export function questionsByCategory(key: string): Question[] {
  return listQuestions().filter((q) => q.category_key === key);
}

export function getQuestion(slug: string): Question | null {
  return getSnapshot().questions[slug] ?? null;
}

/** 질문·카테고리 순위표에 나온 브랜드를 모아 브랜드 페이지용 모델을 만든다. */
export function getEntities(): Entity[] {
  const snap = getSnapshot();
  const map = new Map<string, Entity>();
  const add = (slug: string, name: string, categoryKey: string, questionSlug?: string) => {
    if (!slug) return;
    const existing = map.get(slug);
    const entity: Entity =
      existing ?? { slug, name, url: entityUrl(slug), categories: [], questionSlugs: [] };
    if (!entity.categories.includes(categoryKey)) entity.categories.push(categoryKey);
    if (questionSlug && !entity.questionSlugs.includes(questionSlug)) entity.questionSlugs.push(questionSlug);
    map.set(slug, entity);
  };
  for (const q of Object.values(snap.questions)) {
    for (const t of q.top) add(t.entity_slug, t.name, q.category_key, q.slug);
  }
  for (const c of Object.values(snap.categories)) {
    for (const l of c.leaders) add(l.entity_slug, l.name, c.key);
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'ko'));
}

export function getEntity(slug: string): Entity | null {
  return getEntities().find((e) => e.slug === slug) ?? null;
}

/** 브랜드가 어느 질문·카테고리에서 어떤 순위로 나오는지 모은다. */
export function entityAppearances(slug: string) {
  const snap = getSnapshot();
  const inQuestions = Object.values(snap.questions)
    .map((q) => ({ question: q, entry: q.top.find((t) => t.entity_slug === slug) }))
    .filter((x): x is { question: Question; entry: NonNullable<typeof x.entry> } => Boolean(x.entry));
  const inCategories = Object.values(snap.categories)
    .map((c) => ({ category: c, leader: c.leaders.find((l) => l.entity_slug === slug) }))
    .filter((x): x is { category: Snapshot['categories'][string]; leader: NonNullable<typeof x.leader> } =>
      Boolean(x.leader),
    );
  const mentions = Object.values(snap.categories).flatMap((c) =>
    c.ai_mentions.rows
      .filter((r) => r.entity_slug === slug)
      .map((r) => ({ category: c, row: r })),
  );
  return { inQuestions, inCategories, mentions };
}

/** 이 질문 슬러그를 쓰는 장보기 항목 (tool 페이지의 역링크용) — lib/kit.ts 의 템플릿과 별도로 순수 조회만 한다. */
export function describeQuestionUrl(q: Question): string {
  return q.url || questionUrl(q.slug);
}

export interface DataStatus {
  /** preview = 공개 페이지에서 사람이 옮긴 미리보기 스냅샷, api = scripts/refresh.mjs 로 공식 API 응답에서 생성 */
  mode: 'preview' | 'api';
  weekLabel: string;
  editionDate: string;
  methodologyVersion: string;
  generatedAt: string;
  /** 현재 프로세스에 API 키가 설정돼 있는지 (값은 절대 노출하지 않는다) */
  apiKeyConfigured: boolean;
  sourceNote: string;
}

export function getDataStatus(): DataStatus {
  const snap = getSnapshot();
  return {
    mode: snap.source === 'api' ? 'api' : 'preview',
    weekLabel: snap.week_label,
    editionDate: snap.edition_date,
    methodologyVersion: snap.methodology_version,
    generatedAt: snap.generated_at,
    apiKeyConfigured: Boolean(process.env.GENRANK_API_KEY),
    sourceNote: snap.source_note,
  };
}
