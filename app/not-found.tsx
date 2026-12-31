import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="notfound">
      <p className="eyebrow">404</p>
      <h1>이 주소에는 장보기가 없어요</h1>
      <p className="lede" style={{ marginTop: 12 }}>
        주소가 바뀌었거나 이번 주에 공개되지 않은 조합이에요. 첫 화면에서 다시 골라 보세요.
      </p>
      <p style={{ marginTop: 20 }}>
        <Link className="btn btn-primary" href="/">
          첫 화면으로
        </Link>
      </p>
    </section>
  );
}
