export default function HomeLoading() {
  return (
    <main className="home-main" aria-label="Loading stories" aria-busy="true">
      <section className="hero hero--loading">
        <div className="skeleton skeleton--eyebrow" />
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--copy" />
        <div className="skeleton skeleton--button" />
      </section>
      <div className="catalog-shell">
        <section className="content-section">
          <div className="skeleton skeleton--heading" />
          <div className="content-row">
            {Array.from({ length: 5 }, (_, index) => (
              <div className="movie-card movie-card--loading" key={index}>
                <div className="skeleton skeleton--poster" />
                <div className="skeleton skeleton--card-title" />
              </div>
            ))}
          </div>
        </section>
      </div>
      <span className="sr-only">Loading stories</span>
    </main>
  );
}
