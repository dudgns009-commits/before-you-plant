'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CROPS, METHODS, SPACES, isSpaceAllowed, serializeHave, toolsFor } from '@/lib/kit';
import type { CropId, MethodId, SpaceId, ToolId } from '@/lib/kit';

const TAB_LABELS = ['무엇을', '어떻게', '어디서', '가진 도구'];
const LAST_STEP = 3;

/** 작물마다 식물재배기가 맞는지 한 줄 안내 — 고르기 전에 미리 보여 준다. */
const GROWER_CROP_HINT: Record<CropId, string> = {
  lettuce: '흙 없이 물과 빛으로 키우는 식물재배기에 올려요',
  tomato: '방울토마토는 키가 커서 화분·흙이 더 맞아요',
  herb: '바질·민트처럼 물을 좋아하는 허브가 잘 맞아요',
  foliage: '스킨답서스·스투키처럼 물에 강한 종만 맞아요',
};

function makeKey(
  crop: CropId | null,
  method: MethodId | null,
  space: SpaceId | null,
  have: ToolId[],
  budget: boolean,
) {
  if (!crop || !method || !space) return null;
  const q = new URLSearchParams();
  const haveStr = serializeHave(have);
  if (haveStr) q.set('have', haveStr);
  if (budget) q.set('budget', '1');
  const qs = q.toString();
  return `/kit/${crop}/${method}/${space}${qs ? `?${qs}` : ''}`;
}

/** 첫 화면의 4탭 위저드: 작물 → 재배 방식 → 공간 → 이미 가진 도구. 고른 값은 /kit 주소로 이어진다(공유·뒤로가기 가능). */
export function Wizard() {
  const [step, setStep] = useState(0);
  const [crop, setCrop] = useState<CropId | null>(null);
  const [method, setMethod] = useState<MethodId | null>(null);
  const [space, setSpace] = useState<SpaceId | null>(null);
  const [have, setHave] = useState<ToolId[]>([]);
  const [budget, setBudget] = useState(false);

  const href = makeKey(crop, method, space, have, budget);
  const summary = useMemo(() => {
    const c = CROPS.find((x) => x.id === crop);
    const m = METHODS.find((x) => x.id === method);
    const s = SPACES.find((x) => x.id === space);
    const parts = [c?.name, m?.name, s?.name].filter((x): x is string => Boolean(x));
    if (have.length) parts.push(`가진 도구 ${have.length}개`);
    if (budget) parts.push('가성비 모드');
    return parts.length ? parts.join(' · ') : '위에서 작물부터 골라 보세요';
  }, [crop, method, space, have, budget]);

  /** 방식·공간이 바뀌면 그 조합에서 쓰지 않는 도구는 '이미 있어요'에서 빼 둔다. */
  const pruneHave = (nextMethod: MethodId, nextSpace: SpaceId | null, list: ToolId[]) => {
    const allowed = toolsFor(nextMethod, nextSpace).map((t) => t.id);
    return list.filter((id) => allowed.includes(id));
  };

  const selectMethod = (id: MethodId) => {
    setMethod(id);
    const nextSpace = space && !isSpaceAllowed(id, space) ? null : space;
    if (nextSpace !== space) setSpace(nextSpace);
    setHave((prev) => pruneHave(id, nextSpace, prev));
    setStep(2);
  };

  const selectSpace = (id: SpaceId) => {
    setSpace(id);
    setHave((prev) => pruneHave(method ?? 'soil', id, prev));
    setStep(3);
  };

  const toggleHave = (id: ToolId) =>
    setHave((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toolChoices = toolsFor(method ?? 'soil', space);

  return (
    <section className="wizard" aria-label="이번 주 장보기 만들기">
      <div className="tabs" role="tablist" aria-label="장보기 조건 4단계">
        {TAB_LABELS.map((label, i) => (
          <button
            key={label}
            type="button"
            role="tab"
            id={`wizard-tab-${i}`}
            aria-selected={step === i}
            aria-controls={`wizard-panel-${i}`}
            className="tab"
            onClick={() => setStep(i)}
          >
            <span className="tab-num">0{i + 1}</span>
            <span className="tab-label">{label}</span>
          </button>
        ))}
      </div>

      <div className="tabpanel" role="tabpanel" id={`wizard-panel-${step}`} aria-labelledby={`wizard-tab-${step}`}>
        {step === 0 && (
          <>
            <h2>무엇을 기를까요?</h2>
            <p className="hint">고른 작물·재배 방식·공간에 필요한 것만 장보기에 남아요.</p>
            <div className="choices">
              {CROPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="choice"
                  aria-pressed={crop === c.id}
                  onClick={() => {
                    setCrop(c.id);
                    setStep(1);
                  }}
                >
                  {c.name}
                  <small>{c.hint}</small>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h2>어떻게 키울까요?</h2>
            <p className="hint">방식에 따라 장보기 항목이 달라져요.</p>
            <div className="choices">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="choice"
                  aria-pressed={method === m.id}
                  onClick={() => selectMethod(m.id)}
                >
                  {m.name}
                  <small>{m.id === 'grower' && crop ? GROWER_CROP_HINT[crop] : m.hint}</small>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>어디서 기를까요?</h2>
            <p className="hint">
              {method === 'grower'
                ? '식물재배기는 바람과 비를 피하는 베란다 창가나 실내에 둬요.'
                : crop === 'foliage'
                  ? '마당·텃밭이면 호스릴을, 베란다·실내면 잎 주변 습도를 맞추는 분무기를 챙겨요.'
                  : '마당·텃밭은 호스릴이 기본이고, 베란다·실내는 물조리개로 물을 줘요. 분무기는 선택이에요.'}
            </p>
            <div className="choices">
              {SPACES.map((s) => {
                const disabled = !isSpaceAllowed(method, s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    className="choice"
                    aria-pressed={space === s.id}
                    disabled={disabled}
                    onClick={() => selectSpace(s.id)}
                  >
                    {s.name}
                    <small>{disabled ? '식물재배기는 실내·베란다에 둬요' : s.hint}</small>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {step === LAST_STEP && (
          <>
            <h2>이미 가지고 있는 것이 있나요?</h2>
            <p className="hint">체크한 도구는 장보기에서 빼서 &lsquo;이미 있어요&rsquo;로 접어 둬요.</p>
            <div className="choices">
              {toolChoices.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="choice choice-check"
                  aria-pressed={have.includes(t.id)}
                  onClick={() => toggleHave(t.id)}
                >
                  {t.name}
                </button>
              ))}
            </div>
            <label className="toggle-row">
              <span className="check">
                <input type="checkbox" checked={budget} onChange={(e) => setBudget(e.target.checked)} />
              </span>
              <span>
                예산이 빠듯해요 <span className="muted small">— &lsquo;가성비 좋은 원예 도구는?&rsquo; 질문을 맨 위로</span>
              </span>
            </label>
          </>
        )}
      </div>

      <div className="wizard-actions">
        <span className="wizard-summary" aria-live="polite">
          {summary}
        </span>
        <div className="btn-row">
          {step > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
              이전
            </button>
          )}
          {step < LAST_STEP && (
            <button
              type="button"
              className="btn"
              onClick={() => setStep(step + 1)}
              disabled={(step === 0 && !crop) || (step === 1 && !method) || (step === 2 && !space)}
            >
              다음
            </button>
          )}
          {href ? (
            <Link className="btn btn-primary" href={href}>
              이번 주 장보기 만들기
            </Link>
          ) : (
            <button type="button" className="btn btn-primary" disabled title="작물·재배 방식·공간을 먼저 고르세요">
              이번 주 장보기 만들기
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
