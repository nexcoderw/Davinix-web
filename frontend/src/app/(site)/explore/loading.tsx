export default function ExploreLoading() {
  return (
    <main className="page-main">
      <div className="page-hero page-hero--compact">
        <div className="skeleton skeleton--eyebrow" />
        <div className="skeleton skeleton--title" />
      </div>
      <div className="catalog-shell">
        <div className="skeleton skeleton--heading" />
        <div className="catalog-grid">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index}>
              <div className="skeleton skeleton--poster" />
              <div className="skeleton skeleton--card-title" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
