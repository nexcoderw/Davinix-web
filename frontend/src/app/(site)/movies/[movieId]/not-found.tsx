import Link from "next/link";

export default function MovieNotFound() {
  return (
    <main className="page-main">
      <div className="catalog-shell catalog-shell--state">
        <section className="status-panel">
          <span className="status-panel__mark">404</span>
          <div>
            <span className="eyebrow">TITLE NOT FOUND</span>
            <h2>This story has left the screen.</h2>
            <p>It may be unpublished, private, or no longer available.</p>
          </div>
          <Link className="button button--secondary" href="/explore">
            Explore available titles
          </Link>
        </section>
      </div>
    </main>
  );
}
