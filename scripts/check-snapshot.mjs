#!/usr/bin/env node
/** 주간 스냅샷 JSON 이 화면이 기대하는 모양인지 검사한다. `npm run check:snapshot` */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const pointer = JSON.parse(fs.readFileSync(path.join(root, 'data/snapshots/current.json'), 'utf-8'));
const snapshot = JSON.parse(fs.readFileSync(path.join(root, pointer.file), 'utf-8'));

const errors = [];
const warn = [];
const need = (cond, msg) => {
  if (!cond) errors.push(msg);
};

need(snapshot.schema === 'genrank-kit-snapshot@1', 'schema 가 genrank-kit-snapshot@1 이 아닙니다');
need(['api', 'public_page_preview'].includes(snapshot.source), 'source 값이 올바르지 않습니다');
need(/^\d{4}-\d{2}-\d{2}$/.test(snapshot.week_start), 'week_start 형식 오류');
need(/^\d{4}-\d{2}-\d{2}$/.test(snapshot.previous_week_start), 'previous_week_start 형식 오류');
need(typeof snapshot.methodology_version === 'string' && snapshot.methodology_version.length > 0, 'methodology_version 없음');
need(Array.isArray(snapshot.panel) && snapshot.panel.length === 6, 'panel 은 6개 AI 서비스여야 합니다');
const weightSum = (snapshot.panel ?? []).reduce((a, p) => a + (p.weight ?? 0), 0);
need(Math.abs(weightSum - 1) < 0.011, `panel 가중치 합이 1 이 아닙니다 (${weightSum})`);

const categories = snapshot.categories ?? {};
need(Object.keys(categories).length === 2, '카테고리 2개(products-home-garden, animals-plants)가 필요합니다');
for (const [key, c] of Object.entries(categories)) {
  need(c.key === key, `category key 불일치: ${key}`);
  need(/^https:\/\/www\.genrank\.com\/ko-kr\/c\//.test(c.url ?? ''), `${key}.url 이 GenRank.com 카테고리 주소가 아닙니다`);
  need(/^https:\/\/www\.genrank\.com\/ko-kr\/w\/\d{4}-\d{2}\/c\//.test(c.edition_url ?? ''), `${key}.edition_url 형식 오류`);
  need(Array.isArray(c.leaders) && c.leaders.length >= 10, `${key}.leaders 가 10개 미만입니다`);
  need(Array.isArray(c.citations) && c.citations.length >= 10, `${key}.citations 가 10개 미만입니다`);
  need((c.ai_mentions?.rows ?? []).length >= 15, `${key}.ai_mentions.rows 가 15개 미만입니다`);
  for (const l of c.leaders ?? []) {
    need(Number.isInteger(l.rank) && l.rank >= 1, `${key} leader rank 오류`);
    need(typeof l.score === 'number' && l.score >= 0, `${key} leader score 오류 (${l.name})`);
    need(l.previous_rank === null || Number.isInteger(l.previous_rank), `${key} leader previous_rank 오류 (${l.name})`);
    need(Boolean(l.entity_slug), `${key} leader entity_slug 없음 (${l.name})`);
  }
  for (const row of c.ai_mentions?.rows ?? []) {
    need(row.counts.length === snapshot.panel.length, `${key} mentions 개수 불일치 (${row.entity_name})`);
    need(row.counts.every((n) => Number.isInteger(n) && n >= 0), `${key} mentions 값 오류 (${row.entity_name})`);
  }
}

const questions = snapshot.questions ?? {};
const slugs = Object.keys(questions);
need(slugs.length === 13, `질문은 13개여야 합니다 (현재 ${slugs.length})`);
const perCategory = {};
let measuredCount = 0;
let pendingCount = 0;
for (const [slug, q] of Object.entries(questions)) {
  need(q.slug === slug, `질문 slug 불일치: ${slug}`);
  need(typeof q.text === 'string' && q.text.length > 3, `${slug} text 없음`);
  need(Boolean(categories[q.category_key]), `${slug} 의 category_key 가 없습니다`);
  need(q.url === `https://www.genrank.com/ko-kr/q/${slug}`, `${slug} url 형식 오류`);
  need(Array.isArray(q.top), `${slug} top 이 배열이 아닙니다`);
  const measured = q.top.length > 0;
  if (measured) {
    measuredCount += 1;
    need(q.top.length >= 3, `${slug} top 이 3개 미만입니다`);
    need(typeof q.week_start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(q.week_start), `${slug} week_start 없음`);
    need(typeof q.methodology_version === 'string' && q.methodology_version.length > 0, `${slug} methodology_version 없음`);
  } else {
    // 새로 열려 아직 측정 전(weeks_measured 0)인 질문만 top 이 비어 있을 수 있고, week_start 는 null 이어야 한다.
    pendingCount += 1;
    need(q.status === 'active', `${slug} top 이 비었는데 active 질문이 아닙니다 (${q.status})`);
    need(q.week_start === null, `${slug} top 이 비었는데 week_start 가 있습니다 (${q.week_start})`);
  }
  perCategory[q.category_key] = (perCategory[q.category_key] ?? 0) + 1;
  q.top?.forEach((t, i) => {
    need(t.rank === i + 1, `${slug} top rank 순서 오류`);
    need(typeof t.name === 'string' && t.name.length > 0, `${slug} top name 없음`);
    need(Boolean(t.entity_slug), `${slug} top entity_slug 없음`);
    need(typeof t.score === 'number' && t.score >= 0, `${slug} top score 오류 (${t.name})`);
    need(t.previous_rank === null || Number.isInteger(t.previous_rank), `${slug} top previous_rank 오류 (${t.name})`);
  });
}
need(perCategory['products-home-garden'] === 8, `정원 및 원예용품 질문이 8개가 아닙니다 (${perCategory['products-home-garden']})`);
need(perCategory['animals-plants'] === 5, `식물 및 가드닝 질문이 5개가 아닙니다 (${perCategory['animals-plants']})`);

if (snapshot.source === 'public_page_preview') {
  for (const [slug, q] of Object.entries(questions)) {
    if (q.slug_status !== 'public_question_url_verified_api_pending') {
      warn.push(`${slug}: preview 스냅샷인데 slug_status 가 ${q.slug_status} 입니다`);
    }
  }
}
if (snapshot.source === 'api' && !snapshot.panel.every((p) => p.model_id)) {
  warn.push('api 스냅샷인데 panel 에 model_id 가 없습니다');
}

if (warn.length) {
  console.log(`[check-snapshot] 경고 ${warn.length}건`);
  for (const w of warn) console.log(`  - ${w}`);
}
if (errors.length) {
  console.error(`[check-snapshot] 실패: 오류 ${errors.length}건`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(
  `[check-snapshot] OK — ${snapshot.week_label} (${snapshot.edition_date}, v${snapshot.methodology_version}), source=${snapshot.source}, 질문 ${slugs.length}개(집계 ${measuredCount}·첫 측정 전 ${pendingCount}), 분류 ${Object.keys(categories).length}개, 브랜드 ${new Set(
    Object.values(questions).flatMap((q) => q.top.map((t) => t.entity_slug)),
  ).size}개`,
);
