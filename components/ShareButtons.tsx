'use client';

import { useState } from 'react';

interface Props {
  imageUrl: string;
  fileName: string;
  shareTitle: string;
  shareText: string;
  shareUrl: string;
}

/** 장보기 카드 저장·공유. 이미지 PNG 는 서버(next/og)가 만들고, 공유는 Web Share API 또는 링크 복사. */
export function ShareButtons({ imageUrl, fileName, shareTitle, shareText, shareUrl }: Props) {
  const [message, setMessage] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setMessage('공유 링크를 복사했어요.');
    } catch {
      setMessage(`링크를 복사하지 못했어요. 주소창의 주소를 복사해 주세요: ${shareUrl}`);
    }
  };

  const share = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        setMessage('공유 창을 열었어요.');
      } catch {
        /* 사용자가 공유 창을 닫은 경우 — 알림 없음 */
      }
      return;
    }
    await copy();
  };

  return (
    <div>
      <div className="btn-row">
        <a className="btn btn-primary" href={imageUrl} download={fileName}>
          이미지 카드 저장 (PNG)
        </a>
        <button type="button" className="btn" onClick={share}>
          공유하기
        </button>
        <button type="button" className="btn btn-ghost" onClick={copy}>
          링크 복사
        </button>
      </div>
      <p className="small muted" role="status" aria-live="polite" style={{ marginTop: 8, minHeight: '1.4em' }}>
        {message}
      </p>
    </div>
  );
}
