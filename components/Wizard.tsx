'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { CROPS, SPACES, TOOLS, serializeHave } from '@/lib/kit';
import type { CropId, SpaceId, ToolId } from '@/lib/kit';

const TAB_LABELS = ['무엇을 기를까', '어디서 기를까', '이미 가진 도구'];

function makeKey(crop: CropId | null, space: SpaceId | null, have: ToolId[], budget: boolean) {
  if (!crop || !space) return null;
  const q = new URLSearchParams();
  const haveStr = serializeHave(have);
  if (haveStr) q.set('have', haveStr);
  if (budget) q.set('budget', '1');
  const qs = q.toString();
  return `/kit/${crop}/${space}${qs ? `?${qs}` : ''}`;
}

/** 첫 화면의 3탭 위저드: 작물 → 공간 → 이미 가진 도구. 고른 값은 /kit 주소로 이어진다(공유·뒤로가기 가능). */
export function Wizard() {
  const [step, setStep] = useState(0);
  const [crop, setCrop] = useState<CropId | null>(null);
  const [space, setSpace] = useState<SpaceId | null>(null);
  const [have, setHave] = useState<ToolId[]>([]);
  const [budget, setBudget] = useState(false);

  const href = makeKey(crop, space, have, budget);
  const summary = useMemo(() => {
    const c = CROPS.find((x) => x.id === crop);
    const s = SPACES.find((x) => x.id === space);
    const parts = [c?.name ?? '작물 미선택', s?.name ?? '공간 미선택'];
    parts.push(have.length ? `이미 있는 것 ${have.length}개` : '이미 있는 것 없음');
    if (budget) parts.push('가성비 모드');
    return parts.join(' · ');
  }, [crop, space, have, budget]);

  const toggleHave = (id: ToolId) =>
    setHave((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <section className="wizard" aria-label="이번 주 장보기 만들기">
      <div className="tabs" role="tablist" aria-label="장보기 조건 3단계">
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
            <p className="hint">하나만 고르세요. 고른 작물에 필요한 단계만 장보기에 남아요.</p>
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
            <h2>어디서 기를까요?</h2>
            <p className="hint">빛과 물길이 달라지는 자리예요. 마당이면 호스릴이, 방 안이면 분무기가 목록에 들어와요.</p>
            <div className="choices">
              {SPACES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="choice"
                  aria-pressed={space === s.id}
                  onClick={() => {
                    setSpace(s.id);
                    setStep(2);
                  }}
                >
                  {s.name}
                  <small>{s.hint}</small>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h2>이미 가지고 있는 것이 있나요?</h2>
            <p className="hint">체크한 도구는 장보기에서 빼고 맨 아래 &lsquo;이미 있어요&rsquo;로 접어 둘게요.</p>
            <div className="choices">
              {TOOLS.map((t) => (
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
                예산이 빠듯해요 <span className="muted small">— &lsquo;가성비 좋은 원예 도구는?&rsquo; 질문을 맨 위로 올려요</span>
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
          {step < 2 && (
            <button
              type="button"
              className="btn"
              onClick={() => setStep(step + 1)}
              disabled={(step === 0 && !crop) || (step === 1 && !space)}
            >
              다음
            </button>
          )}
          {href ? (
            <Link className="btn btn-primary" href={href}>
              이번 주 장보기 만들기
            </Link>
          ) : (
            <button type="button" className="btn btn-primary" disabled title="작물과 공간을 먼저 고르세요">
              이번 주 장보기 만들기
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
