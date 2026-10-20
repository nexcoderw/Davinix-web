import Link from "next/link";

export function EmptyState() {
  return (
    <section className="status-panel" aria-labelledby="empty-title">
      <span className="status-panel__mark" aria-hidden="true">
        D
      </span>
      <div>
        <span className="eyebrow">CATALOG</span>
        <h2 id="empty-title">The screen is ready for its first story.</h2>
        <p>
          No published titles are available yet. New releases will appear here
          as soon as they pass review.
        </p>
      </div>
      <Link
        className="button button--secondary"
        href="/login?returnTo=%2Faccount"
      >
        Sign in
      </Link>
    </section>
  );
}
