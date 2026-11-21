import Link from "next/link";

export function HomeErrorState({ offline }: { offline: boolean }) {
  return (
    <section
      className="status-panel status-panel--error"
      role="alert"
      aria-labelledby="catalog-error-title"
    >
      <span className="status-panel__mark" aria-hidden="true">
        !
      </span>
      <div>
        <span className="eyebrow">
          {offline ? "OFFLINE" : "STORIES UNAVAILABLE"}
        </span>
        <h2 id="catalog-error-title">
          {offline
            ? "Reconnect to enter the story."
            : "The stories missed their cue."}
        </h2>
        <p>
          {offline
            ? "Check your connection, then try loading stories again."
            : "DANIVIX could not load published stories right now. Your account remains secure."}
        </p>
      </div>
      <Link className="button button--secondary" href="/">
        Try again
      </Link>
    </section>
  );
}
