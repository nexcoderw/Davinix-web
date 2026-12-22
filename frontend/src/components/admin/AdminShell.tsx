"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "@/components/layout/Brand";
import { Icon } from "@/components/icons/Icon";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { browserSignOut } from "@/lib/auth/client";
import { platformRequest, PlatformError } from "@/lib/platform/client";

interface AdminIdentity {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string;
  role: string;
}

interface AdminAccess {
  user: AdminIdentity;
}

const navigation = [
  { label: "Overview", href: "/admin", icon: "home" },
  { label: "Stories", href: "/admin/stories", icon: "library" },
  { label: "Episodes", href: "/admin/episodes", icon: "film" },
  { label: "Characters", href: "/admin/characters", icon: "user" },
  { label: "Categories", href: "/admin/categories", icon: "compass" },
  { label: "Media Library", href: "/admin/media", icon: "play" },
  { label: "Users", href: "/admin/users", icon: "user" },
  { label: "Creators", href: "/admin/creators", icon: "user" },
  { label: "Movies", href: "/admin/movies", icon: "film" },
  { label: "Moderation", href: "/admin/moderation", icon: "compass" },
  { label: "Reports", href: "/admin/reports", icon: "compass" },
  { label: "AI jobs", href: "/admin/jobs", icon: "sparkles" },
  { label: "Transactions", href: "/admin/transactions", icon: "library" },
  { label: "Payouts", href: "/admin/payouts", icon: "bookmark" },
  { label: "Analytics", href: "/admin/analytics", icon: "compass" },
  { label: "Audit logs", href: "/admin/audit-logs", icon: "library" },
  { label: "System health", href: "/admin/health", icon: "sparkles" },
  { label: "Settings", href: "/admin/settings", icon: "sparkles" },
] as const;

export function AdminGate({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { replace } = useRouter();
  const [access, setAccess] = useState<AdminAccess | null>(null);
  const [error, setError] = useState<PlatformError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError(null);
    platformRequest<AdminAccess>("admin/access")
      .then((value) => active && setAccess(value))
      .catch((reason: unknown) => {
        if (!active) return;
        if (reason instanceof PlatformError && reason.status === 401) {
          replace("/login?returnTo=%2Fadmin");
          return;
        }
        setError(
          reason instanceof PlatformError
            ? reason
            : new PlatformError("Admin access could not be verified.", 503),
        );
      });
    return () => {
      active = false;
    };
  }, [attempt, replace]);

  if (!access && !error)
    return (
      <main className="admin-gate-state" aria-busy="true">
        <img src="/danivix-mark.svg" alt="" />
        <span>Verifying administrator access…</span>
      </main>
    );

  if (error)
    return (
      <main className="admin-gate-state admin-gate-state--error" role="alert">
        <img src="/danivix-mark.svg" alt="" />
        <span>
          {error.status === 403
            ? "Restricted area"
            : "Access check unavailable"}
        </span>
        <h1>
          {error.status === 403
            ? "Administrator permission is required."
            : "We could not verify your access."}
        </h1>
        <p>
          {error.status === 403
            ? "Your account is signed in, but it is not authorized for the DANIVIX admin dashboard."
            : error.message}
        </p>
        <div>
          <Link className="button button--secondary" href="/">
            Return to DANIVIX
          </Link>
          {error.status !== 403 ? (
            <button
              className="button button--primary"
              onClick={() => setAttempt((value) => value + 1)}
            >
              Try again
            </button>
          ) : null}
        </div>
      </main>
    );

  if (!access) return null;

  return <AdminShell user={access.user}>{children}</AdminShell>;
}

export function AdminShell({
  user,
  children,
}: Readonly<{ user: AdminIdentity; children: React.ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function signOut() {
    try {
      await browserSignOut();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  const displayName = user.display_name || user.email.split("@")[0];

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar${sidebarOpen ? " is-open" : ""}`}>
        <div className="admin-sidebar__brand">
          <Brand />
          <span>ADMIN</span>
        </div>
        <nav aria-label="Admin navigation">
          {navigation.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                className={active ? "is-active" : ""}
                href={item.href}
                key={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="admin-sidebar__footer">
          <Link href="/">← Back to DANIVIX</Link>
          <small>Secure administration console</small>
        </div>
      </aside>
      {sidebarOpen ? (
        <button
          className="admin-sidebar-backdrop"
          aria-label="Close admin navigation"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <div className="admin-workspace">
        <header className="admin-topbar">
          <button
            className="admin-menu-button"
            aria-label="Open admin navigation"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="admin-topbar__context">
            <span>ADMIN CONSOLE</span>
            <strong>Content operations</strong>
          </div>
          <ThemeToggle />
          <details className="admin-account-menu">
            <summary>
              {user.avatar_url ? (
                <img src={user.avatar_url} alt="" />
              ) : (
                <span>{displayName.slice(0, 1).toUpperCase()}</span>
              )}
              <span>
                <strong>{displayName}</strong>
                <small>Administrator</small>
              </span>
              <b aria-hidden="true">⌄</b>
            </summary>
            <div>
              <p>{user.email}</p>
              <Link href="/account">Account settings</Link>
              <Link href="/">View DANIVIX</Link>
              <button onClick={() => void signOut()}>Sign out</button>
            </div>
          </details>
        </header>
        {children}
      </div>
    </div>
  );
}
