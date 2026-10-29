"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons/Icon";
import { platformRequest, PlatformError } from "@/lib/platform/client";

interface ActivityItem {
  id: string;
  actor_email: string;
  action: string;
  target_type: string;
  target_identifier: string;
  outcome: string;
  reason: string;
  created_at: string;
}

interface AdminOverviewData {
  range_days: number;
  total_users: number;
  total_stories: number;
  published_stories: number;
  draft_stories: number;
  total_episodes: number;
  recent_activity: ActivityItem[];
}

const metricDefinitions = [
  { key: "total_users", label: "Total users", icon: "user", tone: "violet" },
  {
    key: "total_stories",
    label: "Total stories",
    icon: "library",
    tone: "blue",
  },
  {
    key: "published_stories",
    label: "Published stories",
    icon: "play",
    tone: "green",
  },
  { key: "draft_stories", label: "Draft stories", icon: "film", tone: "gold" },
  {
    key: "total_episodes",
    label: "Total episodes",
    icon: "film",
    tone: "pink",
  },
] as const;

function formatActivityDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AdminOverview() {
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setOverview(
        await platformRequest<AdminOverviewData>("admin/overview?days=30"),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Overview data could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => void load(), [load]);

  if (loading && !overview)
    return (
      <main className="admin-content" aria-busy="true">
        <header className="admin-page-heading">
          <div>
            <span>PLATFORM OVERVIEW</span>
            <h1>Good stories start with clear operations.</h1>
          </div>
        </header>
        <div className="admin-metric-grid">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="admin-skeleton-card" key={index} />
          ))}
        </div>
        <div className="admin-skeleton-panel" />
      </main>
    );

  if (error && !overview)
    return (
      <main className="admin-content">
        <section className="admin-state admin-state--error" role="alert">
          <span>OVERVIEW UNAVAILABLE</span>
          <h1>We could not load platform activity.</h1>
          <p>{error}</p>
          <button
            className="button button--primary"
            onClick={() => void load()}
          >
            Try again
          </button>
        </section>
      </main>
    );

  if (!overview) return null;

  return (
    <main className="admin-content">
      <header className="admin-page-heading">
        <div>
          <span>PLATFORM OVERVIEW</span>
          <h1>Good stories start with clear operations.</h1>
          <p>A live view of DANIVIX publishing activity and audience growth.</p>
        </div>
        <button
          className="button button--secondary button--compact"
          disabled={loading}
          onClick={() => void load()}
        >
          {loading ? "Refreshing…" : "Refresh data"}
        </button>
      </header>

      {error ? (
        <div className="admin-inline-error" role="alert">
          {error}
        </div>
      ) : null}

      <section className="admin-metric-grid" aria-label="Platform totals">
        {metricDefinitions.map((metric) => (
          <article
            className={`admin-metric-card is-${metric.tone}`}
            key={metric.key}
          >
            <div>
              <Icon name={metric.icon} />
            </div>
            <span>{metric.label}</span>
            <strong>{overview[metric.key].toLocaleString()}</strong>
            <small>Authoritative database total</small>
          </article>
        ))}
      </section>

      <section className="admin-activity-panel">
        <div className="admin-section-heading">
          <div>
            <span>LAST {overview.range_days} DAYS</span>
            <h2>Recent activity</h2>
          </div>
          <small>{overview.recent_activity.length} recorded events</small>
        </div>
        {overview.recent_activity.length ? (
          <div className="admin-activity-list">
            {overview.recent_activity.map((item) => (
              <article key={item.id}>
                <span className={`admin-activity-mark is-${item.outcome}`} />
                <div>
                  <strong>{item.action.replaceAll(".", " ")}</strong>
                  <p>
                    {item.actor_email} · {item.target_type}
                  </p>
                </div>
                <span className={`admin-status is-${item.outcome}`}>
                  {item.outcome}
                </span>
                <time dateTime={item.created_at}>
                  {formatActivityDate(item.created_at)}
                </time>
              </article>
            ))}
          </div>
        ) : (
          <div className="admin-empty-state">
            <Icon name="sparkles" />
            <h3>No recent administrative activity</h3>
            <p>Audited staff actions will appear here when they occur.</p>
          </div>
        )}
      </section>
    </main>
  );
}
