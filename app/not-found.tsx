import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page-shell">
      <section className="panel setup-panel">
        <h1>아이디어를 찾을 수 없습니다</h1>
        <p>삭제되었거나 숨김 처리된 글일 수 있습니다.</p>
        <Link className="text-link" href="/">
          홈으로 돌아가기
        </Link>
      </section>
    </main>
  );
}

