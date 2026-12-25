import type { SVGProps } from 'react';

/** 직접 그린 선 아이콘 (이모지·외부 아이콘 세트 미사용). */
export function SproutMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" {...props}>
      <path d="M12 21v-9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M12 13c0-3.4 2.3-5.6 6.4-5.6-.2 3.6-2.5 5.6-6.4 5.6Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12 16c0-2.8-1.9-4.7-5.4-4.7.2 3 2.1 4.7 5.4 4.7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M6 21h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowUpRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PotMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}>
      <path d="M11 20h18l-2 12H13l-2-12Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8 16h24v4H8z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M20 16v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M20 12c0-3.2 2-5 5.4-5-.2 3.2-2.1 5-5.4 5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
