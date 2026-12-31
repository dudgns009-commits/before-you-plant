import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="notfound">
      <p className="eyebrow">404</p>
      <h1>이 주소에는 장보기가 없어요</h1>
      <p className="lede" style={{ marginTop: 12 }}>
        작물·재배 방식·공간 조합이 바뀌었거나, 질문이 이번 주 공개되지 않았을 수 있어요. 첫 화면에서 다시 고르면 필요한 것만 남겨
        드립니다.
      </p>
      <p style={{ marginTop: 20 }}>
        <Link className="btn btn-primary" href="/">
          첫 화면으로
        </Link>
      </p>
    </section>
  );
}
