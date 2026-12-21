"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type {
  NotificationItem,
  NotificationPreferences,
} from "@/lib/platform/types";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";

type PreferenceKey =
  | "new_follower_enabled"
  | "comment_reply_enabled"
  | "creator_release_enabled"
  | "publication_updates_enabled";

const preferenceLabels: Array<[PreferenceKey, string]> = [
  ["new_follower_enabled", "New followers"],
  ["comment_reply_enabled", "Comment replies"],
  ["creator_release_enabled", "Creator releases"],
  ["publication_updates_enabled", "Publication updates"],
];

function relativeDate(value: string): string {
  const age = Date.now() - new Date(value).getTime();
  const minutes = Math.max(0, Math.round(age / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  return days < 7 ? `${days}d` : new Date(value).toLocaleDateString();
}

export function NotificationsCenter() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [preferences, setPreferences] =
    useState<NotificationPreferences | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [savingPreference, setSavingPreference] =
    useState<PreferenceKey | null>(null);
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, settings] = await Promise.all([
        platformRequest<unknown>("me/notifications?page_size=50"),
        platformRequest<NotificationPreferences>("me/notification-preferences"),
      ]);
      setItems(resultList(list));
      setPreferences(settings);
      setError("");
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Notifications could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => void load(), [load]);

  async function markRead(id: string) {
    setUpdatingId(id);
    setError("");
    try {
      const updated = await platformRequest<NotificationItem>(
        `me/notifications/${id}/read`,
        {
          method: "POST",
          ...jsonBody({}),
        },
      );
      setItems((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "The notification could not be updated.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function markAllRead() {
    setMarkingAll(true);
    setError("");
    try {
      await platformRequest("me/notifications/mark-all-read", {
        method: "POST",
        ...jsonBody({}),
      });
      setItems((current) =>
        current.map((item) => ({ ...item, is_read: true })),
      );
      setNotice("All notifications marked as read.");
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Notifications could not be updated.",
      );
    } finally {
      setMarkingAll(false);
    }
  }

  async function updatePreference(key: PreferenceKey, checked: boolean) {
    if (!preferences) return;
    const next = { ...preferences, [key]: checked };
    setPreferences(next);
    setSavingPreference(key);
    setError("");
    setNotice("");
    try {
      setPreferences(
        await platformRequest<NotificationPreferences>(
          "me/notification-preferences",
          {
            method: "PATCH",
            ...jsonBody({ [key]: checked }),
          },
        ),
      );
    } catch (reason) {
      setPreferences(preferences);
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Preferences could not be saved.",
      );
    } finally {
      setSavingPreference(null);
    }
  }

  const unreadCount = items.filter((item) => !item.is_read).length;
  const visibleItems =
    filter === "unread" ? items.filter((item) => !item.is_read) : items;

  return (
    <main className="platform-page platform-page--narrow platform-page--notifications">
      <header className="platform-hero platform-hero--compact">
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>Notifications</h1>
      </header>
      {error ? (
        <div className="form-error" role="alert">
          {error}
          <button
            className="text-button"
            type="button"
            onClick={() => void load()}
          >
            Try again
          </button>
        </div>
      ) : null}
      {notice ? (
        <div className="platform-notice" role="status">
          {notice}
        </div>
      ) : null}
      <section className="platform-section">
        <div className="platform-section__heading">
          <div>
            <h2>Recent activity</h2>
            <p className="platform-section__summary">
              {unreadCount ? `${unreadCount} unread` : "You’re all caught up"}
            </p>
          </div>
          <div className="notification-toolbar">
            <div
              className="notification-filters"
              role="group"
              aria-label="Notification filter"
            >
              {(["all", "unread"] as const).map((value) => (
                <button
                  className={filter === value ? "is-active" : ""}
                  type="button"
                  key={value}
                  aria-pressed={filter === value}
                  onClick={() => setFilter(value)}
                >
                  {value[0].toUpperCase() + value.slice(1)}
                </button>
              ))}
            </div>
            <button
              className="text-button"
              type="button"
              disabled={!unreadCount || markingAll}
              onClick={() => void markAllRead()}
            >
              {markingAll ? "Updating…" : "Mark all read"}
            </button>
          </div>
        </div>
        {loading ? (
          <div className="platform-state">Loading notifications…</div>
        ) : null}
        {!loading && !items.length ? (
          <div className="platform-empty">You have no notifications.</div>
        ) : null}
        {!loading && items.length > 0 && !visibleItems.length ? (
          <div className="platform-empty">No unread notifications.</div>
        ) : null}
        <div className="notification-list">
          {visibleItems.map((item) => (
            <article
              className={
                item.is_read
                  ? "notification-row"
                  : "notification-row notification-row--unread"
              }
              key={item.id}
            >
              {item.actor ? (
                <MediaArtwork
                  className="notification-row__avatar"
                  src={item.actor.avatar_url}
                  alt={item.actor.display_name || item.actor.username}
                />
              ) : (
                <span className="notification-row__icon" aria-hidden="true">
                  •
                </span>
              )}
              <div>
                <p className="notification-row__message">
                  {item.message || item.title}
                </p>
                <time
                  dateTime={item.created_at}
                  title={new Date(item.created_at).toLocaleString()}
                >
                  {relativeDate(item.created_at)}
                </time>
              </div>
              <div className="platform-actions">
                {item.destination_path ? (
                  <Link className="text-link" href={item.destination_path}>
                    Open
                  </Link>
                ) : null}
                {!item.is_read ? (
                  <button
                    className="text-button"
                    type="button"
                    disabled={updatingId === item.id}
                    onClick={() => void markRead(item.id)}
                  >
                    {updatingId === item.id ? "Updating…" : "Mark read"}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section
        className="platform-panel platform-section"
        aria-labelledby="notification-settings"
      >
        <h2 id="notification-settings">Notification preferences</h2>
        {preferences ? (
          <div className="preference-list">
            {preferenceLabels.map(([key, label]) => (
              <label className="toggle-row" key={key}>
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(preferences[key])}
                  disabled={savingPreference === key}
                  aria-label={`Enable ${label.toLowerCase()} notifications`}
                  onChange={(event) =>
                    void updatePreference(key, event.target.checked)
                  }
                />
              </label>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  );
}
