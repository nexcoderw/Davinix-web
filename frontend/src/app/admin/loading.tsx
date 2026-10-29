export default function AdminLoading() {
  return (
    <main
      className="admin-content"
      aria-busy="true"
      aria-label="Loading admin dashboard"
    >
      <div className="admin-page-heading admin-page-heading--loading" />
      <div className="admin-metric-grid">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="admin-skeleton-card" key={index} />
        ))}
      </div>
      <div className="admin-skeleton-panel" />
    </main>
  );
}
