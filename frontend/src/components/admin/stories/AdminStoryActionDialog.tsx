"use client";

import { useEffect, useState } from "react";
import type { AdminStory, AdminStoryAction } from "@/lib/admin/stories";

const copy: Record<
  AdminStoryAction,
  { title: string; detail: string; confirm: string }
> = {
  publish: {
    title: "Publish story",
    detail: "The story will become visible to DANIVIX readers immediately.",
    confirm: "Publish story",
  },
  unpublish: {
    title: "Unpublish story",
    detail:
      "The story will leave the public catalog and return to draft status.",
    confirm: "Unpublish story",
  },
  archive: {
    title: "Archive story",
    detail:
      "The story will be removed from active editorial work and kept for records.",
    confirm: "Archive story",
  },
  delete: {
    title: "Delete story permanently",
    detail:
      "This removes the story and all of its episodes. This cannot be undone.",
    confirm: "Delete permanently",
  },
};

export function AdminStoryActionDialog({
  story,
  action,
  pending,
  error,
  onCancel,
  onConfirm,
}: {
  story: AdminStory;
  action: AdminStoryAction;
  pending: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const content = copy[action];
  const canConfirm =
    reason.trim().length >= 5 &&
    (action !== "delete" || confirmation.trim() === story.title);

  useEffect(() => {
    setReason("");
    setConfirmation("");
  }, [action, story.id]);

  return (
    <div
      className="admin-modal-backdrop"
      role="presentation"
      onMouseDown={onCancel}
    >
      <section
        className={`admin-modal${action === "delete" ? " is-danger" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-action-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="admin-modal__eyebrow">EDITORIAL CONFIRMATION</span>
        <h2 id="story-action-title">{content.title}</h2>
        <p>{content.detail}</p>
        <div className="admin-modal__story">
          <strong>{story.title}</strong>
          <span>{story.author_name}</span>
        </div>
        <label className="admin-form-field">
          <span>Reason</span>
          <textarea
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Record the editorial reason for the audit log…"
            autoFocus
          />
          <small>Required · minimum 5 characters</small>
        </label>
        {action === "delete" ? (
          <label className="admin-form-field">
            <span>Type “{story.title}” to confirm</span>
            <input
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
            />
          </label>
        ) : null}
        {error ? (
          <p className="admin-form-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="admin-modal__actions">
          <button
            className="button button--secondary"
            type="button"
            onClick={onCancel}
            disabled={pending}
          >
            Cancel
          </button>
          <button
            className={`button ${action === "delete" ? "admin-danger-button" : "button--primary"}`}
            type="button"
            disabled={!canConfirm || pending}
            onClick={() => onConfirm(reason.trim())}
          >
            {pending ? "Working…" : content.confirm}
          </button>
        </div>
      </section>
    </div>
  );
}
