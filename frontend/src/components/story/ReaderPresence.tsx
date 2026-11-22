"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import {
  jsonBody,
  platformRequest,
  PlatformError,
} from "@/lib/platform/client";
import type {
  ReaderPresenceMember,
  ReaderPresenceSnapshot,
  DirectCall,
  DirectCallMode,
} from "@/lib/platform/types";

export function ReaderPresence({
  storyId,
  chapterId,
}: {
  storyId: string;
  chapterId: string;
}) {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<ReaderPresenceSnapshot | null>(null);
  const [status, setStatus] = useState<
    "loading" | "ready" | "signed-out" | "error"
  >("loading");
  const [open, setOpen] = useState(false);
  const [pendingFollow, setPendingFollow] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");
  const [pendingCall, setPendingCall] = useState<string | null>(null);

  const heartbeat = useCallback(async () => {
    try {
      const value = await platformRequest<ReaderPresenceSnapshot>(
        `stories/${storyId}/chapters/${chapterId}/presence`,
        { method: "POST", ...jsonBody({}) },
      );
      setSnapshot(value);
      setStatus("ready");
    } catch (reason) {
      if (reason instanceof PlatformError && reason.status === 401) {
        setStatus("signed-out");
      } else {
        setStatus("error");
      }
    }
  }, [chapterId, storyId]);

  useEffect(() => {
    setOpen(false);
    setSnapshot(null);
    setStatus("loading");
    void heartbeat();
    const timer = window.setInterval(() => void heartbeat(), 25_000);
    return () => window.clearInterval(timer);
  }, [heartbeat]);

  async function follow(reader: ReaderPresenceMember) {
    setPendingFollow(reader.id);
    setActionMessage("");
    try {
      await platformRequest(`creators/${reader.creator_profile_id}/follow`, {
        method: "POST",
        ...jsonBody({}),
      });
      setSnapshot((current) =>
        current
          ? {
              ...current,
              readers: current.readers.map((item) =>
                item.id === reader.id
                  ? {
                      ...item,
                      is_following: true,
                      can_message: item.follows_you,
                    }
                  : item,
              ),
            }
          : current,
      );
    } catch {
      setActionMessage("Follow could not be updated. Please try again.");
    } finally {
      setPendingFollow(null);
    }
  }

  async function startCall(reader: ReaderPresenceMember, mode: DirectCallMode) {
    setPendingCall(`${reader.id}:${mode}`);
    setActionMessage("");
    try {
      const call = await platformRequest<DirectCall>("me/calls", {
        method: "POST",
        ...jsonBody({ recipient_id: reader.id, mode }),
      });
      router.push(`/calls/${call.id}`);
    } catch {
      setActionMessage("The call could not be started. Please try again.");
      setPendingCall(null);
    }
  }

  if (status === "signed-out")
    return (
      <Link className="reader-presence__signin" href="/login">
        Sign in to join readers
      </Link>
    );

  if (status === "error")
    return <span className="reader-presence__status">Readers unavailable</span>;

  const activeCount = snapshot?.active_count ?? 0;
  const label =
    status === "loading"
      ? "Checking readers…"
      : activeCount <= 1
        ? "Only you here"
        : `${activeCount} reading here`;

  return (
    <div className="reader-presence">
      <button
        className="reader-presence__trigger"
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="reader-presence__pulse" aria-hidden="true" />
        {label}
      </button>
      {open ? (
        <section
          className="reader-presence__panel"
          aria-label="Readers on this chapter"
          role="dialog"
        >
          <header>
            <div>
              <strong>Reading this chapter</strong>
              <span>Visible only while this chapter is open.</span>
            </div>
            <button
              type="button"
              aria-label="Close reader list"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </header>
          {snapshot?.readers.length ? (
            <ul>
              {snapshot.readers.map((reader) => (
                <li key={reader.id}>
                  <MediaArtwork
                    className="reader-presence__avatar"
                    src={reader.avatar_url}
                    alt={reader.display_name || reader.username}
                  />
                  <div>
                    <Link href={`/creators/${reader.creator_profile_id}`}>
                      {reader.display_name || reader.username}
                    </Link>
                    <span>
                      {reader.can_message
                        ? "You follow each other"
                        : reader.follows_you
                          ? "Follows you"
                          : reader.is_following
                            ? "Waiting for follow back"
                            : "Reading with you"}
                    </span>
                  </div>
                  {reader.can_message ? (
                    <div className="reader-presence__actions">
                      <button
                        className="reader-presence__action"
                        type="button"
                        disabled={pendingCall !== null}
                        onClick={() => void startCall(reader, "voice")}
                      >
                        {pendingCall === `${reader.id}:voice`
                          ? "Calling…"
                          : "Voice"}
                      </button>
                      <button
                        className="reader-presence__action"
                        type="button"
                        disabled={pendingCall !== null}
                        onClick={() => void startCall(reader, "video")}
                      >
                        {pendingCall === `${reader.id}:video`
                          ? "Calling…"
                          : "Video"}
                      </button>
                      <Link
                        className="reader-presence__action"
                        href={`/messages?recipient=${reader.id}`}
                      >
                        Message
                      </Link>
                    </div>
                  ) : reader.is_following ? (
                    <span className="reader-presence__waiting">Following</span>
                  ) : (
                    <button
                      className="reader-presence__action"
                      type="button"
                      disabled={pendingFollow === reader.id}
                      onClick={() => void follow(reader)}
                    >
                      {pendingFollow === reader.id
                        ? "Following…"
                        : reader.follows_you
                          ? "Follow back"
                          : "Follow"}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>You are the only signed-in reader on this chapter right now.</p>
          )}
          {actionMessage ? <p role="status">{actionMessage}</p> : null}
        </section>
      ) : null}
    </div>
  );
}
