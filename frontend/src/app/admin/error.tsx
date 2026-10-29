"use client";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main className="admin-content">
      <section className="admin-state admin-state--error" role="alert">
        <span>Dashboard unavailable</span>
        <h1>The admin area could not be loaded.</h1>
        <p>
          No changes were made. Retry the request when the service is available.
        </p>
        <button className="button button--primary" onClick={reset}>
          Try again
        </button>
      </section>
    </main>
  );
}
