"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  browserCurrentUser,
  browserSignOut,
  browserUpdateUser,
  BrowserAuthError,
} from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";
import { CreatorProfileManager } from "@/components/platform/CreatorProfileManager";

type State =
  | { status: "loading" }
  | { status: "ready"; user: AuthenticatedUser }
  | { status: "error"; message: string };

export function AccountProfile() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });
  const [signingOut, setSigningOut] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    browserCurrentUser()
      .then((user) => active && setState({ status: "ready", user }))
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof BrowserAuthError && error.status === 401) {
          router.replace("/login?returnTo=%2Faccount");
          return;
        }
        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Your account could not be loaded.",
        });
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function logOut() {
    setSigningOut(true);
    try {
      await browserSignOut();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status !== "ready") return;
    const form = new FormData(event.currentTarget);
    setMessage("");
    try {
      const user = await browserUpdateUser({
        displayName: String(form.get("displayName") ?? "").trim(),
        bio: String(form.get("bio") ?? "").trim(),
        avatarUrl: String(form.get("avatarUrl") ?? "").trim(),
      });
      setState({ status: "ready", user });
      setEditing(false);
      setMessage("Profile saved.");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Your profile could not be saved.",
      );
    }
  }

  return (
    <main className="account-shell account-shell--wide">
      <div className="ambient-glow ambient-glow--primary" aria-hidden="true" />
      <section className="account-card glass-panel" aria-live="polite">
        {state.status === "loading" && (
          <>
            <span className="eyebrow">RESTORING SESSION</span>
            <h1>Opening your account…</h1>
            <div className="skeleton" aria-hidden="true" />
          </>
        )}
        {state.status === "error" && (
          <>
            <span className="eyebrow">CONNECTION ISSUE</span>
            <h1>We couldn’t open your account.</h1>
            <p role="alert">{state.message}</p>
            <button
              className="button button--secondary"
              onClick={() => location.reload()}
            >
              Try again
            </button>
          </>
        )}
        {state.status === "ready" && (
          <>
            <span className="eyebrow">AUTHENTICATED</span>
            <h1>{state.user.displayName || state.user.username}</h1>
            <p>{state.user.email}</p>
            <dl className="profile-facts">
              <div>
                <dt>Role</dt>
                <dd>{state.user.role}</dd>
              </div>
              <div>
                <dt>Session</dt>
                <dd>Secure</dd>
              </div>
            </dl>
            {editing ? (
              <form className="account-edit-form" onSubmit={saveProfile}>
                <label>
                  Display name
                  <input
                    name="displayName"
                    defaultValue={state.user.displayName}
                    maxLength={80}
                  />
                </label>
                <label>
                  Biography
                  <textarea
                    name="bio"
                    defaultValue={state.user.bio}
                    maxLength={500}
                    rows={4}
                  />
                </label>
                <label>
                  Avatar URL
                  <input
                    name="avatarUrl"
                    defaultValue={state.user.avatarUrl}
                    type="url"
                  />
                </label>
                <div className="platform-actions">
                  <button className="button button--primary">
                    Save profile
                  </button>
                  <button
                    className="button button--secondary"
                    type="button"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p className="account-note">
                  {state.user.bio ||
                    "Add a biography to personalize your profile."}
                </p>
                <button
                  className="button button--primary"
                  onClick={() => setEditing(true)}
                >
                  Edit profile
                </button>
              </>
            )}
            {message ? (
              <p className="form-message" role="status">
                {message}
              </p>
            ) : null}
            <nav className="account-links" aria-label="Account destinations">
              <Link href="/my-list">My List</Link>
              <Link href="/watch-history">Watch History</Link>
              <Link href="/notifications">Notifications</Link>
              <Link href="/billing">Plans & credits</Link>
              <Link href="/creators">Creators</Link>
              {state.user.role === "creator" ||
              state.user.role === "administrator" ? (
                <Link href="/studio">Movie Studio</Link>
              ) : null}
              {state.user.role === "administrator" ||
              state.user.role === "moderator" ? (
                <Link href="/admin">Operations</Link>
              ) : null}
            </nav>
            <button
              className="button button--secondary"
              onClick={logOut}
              disabled={signingOut}
            >
              {signingOut ? "Signing out…" : "Sign out"}
            </button>
          </>
        )}
      </section>
      {state.status === "ready" &&
      (state.user.role === "creator" || state.user.role === "administrator") ? (
        <CreatorProfileManager />
      ) : null}
    </main>
  );
}
