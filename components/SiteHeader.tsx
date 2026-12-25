import Link from 'next/link';
import { SproutMark } from './Icons';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="wordmark" aria-label="심기 전에 — 첫 화면으로">
          <SproutMark />
          <span>
            심기 전에 <small>Before You Plant</small>
          </span>
        </Link>
        <nav className="site-nav" aria-label="주요 메뉴">
          <Link href="/">장보기 만들기</Link>
          <Link href="/c/products-home-garden">원예용품</Link>
          <Link href="/c/animals-plants">식물</Link>
          <Link href="/about">데이터</Link>
        </nav>
      </div>
    </header>
  );
}
