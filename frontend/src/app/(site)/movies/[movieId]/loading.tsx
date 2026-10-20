export default function MovieDetailLoading() {
  return (
    <main className="detail-page">
      <div className="detail-layout">
        <div className="skeleton detail-poster" />
        <div>
          <div className="skeleton skeleton--eyebrow" />
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--copy" />
        </div>
      </div>
    </main>
  );
}
