import { NextResponse } from 'next/server';
import { getDataStatus } from '@/lib/data';
import { genrank, getApiKey, latestCompletedWeek } from '@/lib/genrank';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * 스냅샷 기준 주와, API 키가 있을 때 GenRank.com /runs 로 확인한 최신 완료 주를 알려 준다.
 * 키 값은 절대 응답에 넣지 않는다.
 */
export async function GET() {
  const snapshot = getDataStatus();
  let live: unknown = null;
  if (getApiKey()) {
    const runs = await genrank.runs(4);
    live = runs.ok
      ? { ok: true, latestCompletedWeek: latestCompletedWeek(runs.data), quota: runs.quota }
      : { ok: false, error: runs.error };
  } else {
    live = { ok: false, skipped: true, reason: 'GENRANK_API_KEY 미설정 — 스냅샷으로만 동작 중' };
  }
  return NextResponse.json({ snapshot, live }, { headers: { 'Cache-Control': 'no-store' } });
}
