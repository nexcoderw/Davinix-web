"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="state-shell">
      <section className="glass-panel state-card">
        <span className="eyebrow">UNEXPECTED ERROR</span>
        <h1>Something interrupted the story.</h1>
        <p>Try the page again. Your credentials have not been exposed.</p>
        <button className="button button--primary" onClick={reset}>
          Try again
        </button>
      </section>
    </main>
  );
}
