"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  browserCurrentUser,
  browserSignOut,
  BrowserAuthError,
} from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";

type State =
  | { status: "loading" }
  | { status: "ready"; user: AuthenticatedUser }
  | { status: "error"; message: string };

export function AccountProfile() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });
  const [signingOut, setSigningOut] = useState(false);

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

  return (
    <main className="account-shell">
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
            <p className="account-note">
              This protected placeholder confirms the Django-backed session. No
              JWT is exposed to this page.
            </p>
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
    </main>
  );
}
