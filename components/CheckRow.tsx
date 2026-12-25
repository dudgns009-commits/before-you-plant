'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';

interface Props {
  storageKey: string;
  itemId: string;
  label: string;
  children: ReactNode;
}

/**
 * 장보기 항목 한 줄. 체크(샀어요) 상태는 브라우저 localStorage 에만 남는다(개인정보·계정 없음).
 * 서버가 그린 내용(질문·순위·링크)은 children 으로 그대로 받는다.
 */
export function CheckRow({ storageKey, itemId, label, children }: Props) {
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const ids: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      setChecked(Array.isArray(ids) && ids.includes(itemId));
    } catch {
      setChecked(false);
    }
  }, [storageKey, itemId]);

  const toggle = useCallback(() => {
    setChecked((prev) => {
      const next = !prev;
      try {
        const raw = window.localStorage.getItem(storageKey);
        const ids: string[] = raw ? (JSON.parse(raw) as string[]) : [];
        const set = new Set(Array.isArray(ids) ? ids : []);
        if (next) set.add(itemId);
        else set.delete(itemId);
        window.localStorage.setItem(storageKey, JSON.stringify(Array.from(set)));
      } catch {
        /* 저장소를 막아 둔 브라우저에서는 체크 표시만 유지한다 */
      }
      return next;
    });
  }, [storageKey, itemId]);

  return (
    <div className={`receipt-item${checked ? ' check-done' : ''}`}>
      <label className="check check-toggle" title={label}>
        <input type="checkbox" checked={checked} onChange={toggle} aria-label={label} />
        <span className="visually-hidden">{label}</span>
      </label>
      <div className="item-body">{children}</div>
    </div>
  );
}
