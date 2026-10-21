"use client";

import { useCallback, useEffect, useState } from "react";
import {
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";

interface Overview {
  range_days: number;
  total_users: number;
  active_users: number;
  creators: number;
  published_movies: number;
  pending_submissions: number;
  open_moderation_cases: number;
  generation_jobs: number;
  failed_generation_jobs: number;
  active_subscriptions: number;
  payment_activity: number;
  pending_payouts: number;
}

interface ModerationCase {
  id: string;
  content_type: string;
  content_identifier: string;
  reason: string;
  status: string;
  created_at: string;
}

interface AuditEvent {
  id: string;
  actor_email: string;
  action: string;
  target_type: string;
  outcome: string;
  reason: string;
  created_at: string;
}

interface Health {
  api: string;
  database: string;
  redis: string;
  celery: string;
  storage: string;
  failed_ai_jobs: number;
  failed_media: number;
}

export function AdminOperationsHub() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [moderation, setModeration] = useState<ModerationCase[]>([]);
  const [audit, setAudit] = useState<AuditEvent[]>([]);
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [summary, cases, events, system] = await Promise.all([
        platformRequest<Overview>("admin/overview?days=30"),
        platformRequest<unknown>("admin/moderation?page_size=20"),
        platformRequest<unknown>("admin/audit-logs?page_size=20"),
        platformRequest<Health>("admin/system/health"),
      ]);
      setOverview(summary);
      setModeration(resultList(cases));
      setAudit(resultList(events));
      setHealth(system);
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Operations data could not be loaded.",
      );
    }
  }, []);

  useEffect(() => void load(), [load]);

  if (error)
    return (
      <main className="platform-page">
        <div className="platform-state platform-state--error" role="alert">
          <p>{error}</p>
          <button
            className="button button--secondary"
            onClick={() => void load()}
          >
            Try again
          </button>
        </div>
      </main>
    );
  if (!overview || !health)
    return (
      <main className="platform-page">
        <div className="platform-state">
          Loading authorized operations data…
        </div>
      </main>
    );

  const metrics: Array<[string, number]> = [
    ["Total users", overview.total_users],
    ["Active users", overview.active_users],
    ["Creators", overview.creators],
    ["Published movies", overview.published_movies],
    ["Pending submissions", overview.pending_submissions],
    ["Open moderation", overview.open_moderation_cases],
    ["Generation jobs", overview.generation_jobs],
    ["Failed generation", overview.failed_generation_jobs],
    ["Active subscriptions", overview.active_subscriptions],
    ["Payment activity", overview.payment_activity],
    ["Pending payouts", overview.pending_payouts],
  ];
  return (
    <main className="platform-page">
      <header className="platform-hero">
        <span className="eyebrow">AUTHORIZED STAFF</span>
        <h1>Operations overview</h1>
        <p>
          Read-only parity with the current mobile administration surface.
          Django capability checks remain authoritative.
        </p>
      </header>
      <section className="metric-grid" aria-label="Platform metrics">
        {metrics.map(([label, value]) => (
          <article key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>
      <section className="platform-section">
        <div className="platform-section__heading">
          <h2>System health</h2>
          <button className="text-button" onClick={() => void load()}>
            Refresh
          </button>
        </div>
        <div className="health-grid">
          {(["api", "database", "redis", "celery", "storage"] as const).map(
            (key) => (
              <article key={key}>
                <span>{key}</span>
                <strong className={`health-${health[key]}`}>
                  {health[key]}
                </strong>
              </article>
            ),
          )}
        </div>
      </section>
      <div className="community-columns">
        <section className="platform-panel">
          <h2>Moderation queue</h2>
          <div className="admin-list">
            {moderation.map((item) => (
              <article key={item.id}>
                <strong>
                  {item.content_type} · {item.status}
                </strong>
                <p>{item.reason}</p>
                <time>{new Date(item.created_at).toLocaleString()}</time>
              </article>
            ))}
            {!moderation.length ? (
              <div className="platform-empty">No moderation cases.</div>
            ) : null}
          </div>
        </section>
        <section className="platform-panel">
          <h2>Audit history</h2>
          <div className="admin-list">
            {audit.map((item) => (
              <article key={item.id}>
                <strong>
                  {item.action} · {item.outcome}
                </strong>
                <p>
                  {item.actor_email} · {item.target_type}
                </p>
                <time>{new Date(item.created_at).toLocaleString()}</time>
              </article>
            ))}
            {!audit.length ? (
              <div className="platform-empty">No audit events.</div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
