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

export function NotificationsCenter() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [preferences, setPreferences] =
    useState<NotificationPreferences | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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
    }
  }

  async function markAllRead() {
    try {
      await platformRequest("me/notifications/mark-all-read", {
        method: "POST",
        ...jsonBody({}),
      });
      setItems((current) =>
        current.map((item) => ({ ...item, is_read: true })),
      );
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Notifications could not be updated.",
      );
    }
  }

  async function updatePreference(key: PreferenceKey, checked: boolean) {
    if (!preferences) return;
    const next = { ...preferences, [key]: checked };
    setPreferences(next);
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
    }
  }

  return (
    <main className="platform-page platform-page--narrow">
      <header className="platform-hero platform-hero--compact">
        <span className="eyebrow">YOUR ACCOUNT</span>
        <h1>Notifications</h1>
        <p>Only verified backend events appear here.</p>
      </header>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <section className="platform-section">
        <div className="platform-section__heading">
          <h2>Recent activity</h2>
          <button className="text-button" onClick={() => void markAllRead()}>
            Mark all read
          </button>
        </div>
        {loading ? (
          <div className="platform-state">Loading notifications…</div>
        ) : null}
        {!loading && !items.length ? (
          <div className="platform-empty">You have no notifications.</div>
        ) : null}
        <div className="notification-list">
          {items.map((item) => (
            <article
              className={
                item.is_read
                  ? "notification-row"
                  : "notification-row notification-row--unread"
              }
              key={item.id}
            >
              <div>
                <span className="eyebrow">
                  {item.notification_type.replaceAll("_", " ")}
                </span>
                <h3>{item.title}</h3>
                <p>{item.message}</p>
                <time>{new Date(item.created_at).toLocaleString()}</time>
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
                    onClick={() => void markRead(item.id)}
                  >
                    Mark read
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
