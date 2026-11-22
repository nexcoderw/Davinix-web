"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { jsonBody, platformRequest } from "@/lib/platform/client";
import type { DirectCall } from "@/lib/platform/types";

export function IncomingCallMonitor() {
  const router = useRouter();
  const [call, setCall] = useState<DirectCall | null>(null);
  const [pending, setPending] = useState<"accept" | "reject" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const incoming = await platformRequest<DirectCall | undefined>(
          "me/calls/incoming",
        );
        if (active) setCall(incoming ?? null);
      } catch {
        if (active) setCall(null);
      }
    }
    void check();
    const timer = window.setInterval(() => void check(), 5_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  async function respond(action: "accept" | "reject") {
    if (!call) return;
    setPending(action);
    setError("");
    try {
      const updated = await platformRequest<DirectCall>(
        `me/calls/${call.id}/${action}`,
        { method: "POST", ...jsonBody({}) },
      );
      setCall(null);
      if (action === "accept") router.push(`/calls/${updated.id}`);
    } catch {
      setError("The call could not be updated. Please try again.");
    } finally {
      setPending(null);
    }
  }

  if (!call) return null;

  return (
    <div className="incoming-call" role="dialog" aria-modal="true">
      <div className="incoming-call__card">
        <span className="incoming-call__eyebrow">
          Incoming {call.mode} call
        </span>
        <MediaArtwork
          className="incoming-call__avatar"
          src={call.other_member.avatar_url}
          alt={call.other_member.display_name || call.other_member.username}
        />
        <h2>{call.other_member.display_name || call.other_member.username}</h2>
        <p>wants to talk with you.</p>
        {error ? <p role="alert">{error}</p> : null}
        <div className="incoming-call__actions">
          <button
            type="button"
            className="incoming-call__decline"
            disabled={pending !== null}
            onClick={() => void respond("reject")}
          >
            {pending === "reject" ? "Declining…" : "Decline"}
          </button>
          <button
            type="button"
            className="incoming-call__accept"
            disabled={pending !== null}
            onClick={() => void respond("accept")}
          >
            {pending === "accept" ? "Connecting…" : "Accept"}
          </button>
        </div>
      </div>
    </div>
  );
}
