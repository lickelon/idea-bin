type IdeaDetailBodyProps = {
  details: string | null;
  discardReason: string | null;
};

export default function IdeaDetailBody({
  details,
  discardReason,
}: IdeaDetailBodyProps) {
  const hasBodyContent = Boolean(details || discardReason);

  return (
    <div className="detail-story-grid">
      {details ? (
        <section className="detail-section-card">
          <span className="detail-section-label">상세 메모</span>
          <p>{details}</p>
        </section>
      ) : null}

      {discardReason ? (
        <section className="detail-section-card">
          <span className="detail-section-label">버리는 이유</span>
          <p>{discardReason}</p>
        </section>
      ) : null}

      {!hasBodyContent ? (
        <div className="detail-empty minimal">
          <strong>본문 없음</strong>
          <p>제목만 등록된 아이디어입니다.</p>
        </div>
      ) : null}
    </div>
  );
}
