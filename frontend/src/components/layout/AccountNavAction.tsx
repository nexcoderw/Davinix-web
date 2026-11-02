"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { browserCurrentUser } from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";

export function AccountNavAction() {
  const [user, setUser] = useState<AuthenticatedUser | null | undefined>();
  useEffect(() => {
    let active = true;
    const profileUpdated = (event: Event) => {
      const updated = (event as CustomEvent<AuthenticatedUser>).detail;
      if (active && updated) setUser(updated);
    };
    window.addEventListener("danivix:profile-updated", profileUpdated);
    browserCurrentUser()
      .then((value) => active && setUser(value))
      .catch(() => active && setUser(null));
    return () => {
      active = false;
      window.removeEventListener("danivix:profile-updated", profileUpdated);
    };
  }, []);
  if (user === undefined)
    return (
      <span
        className="account-action account-action--loading"
        aria-label="Checking account"
      />
    );
  return user ? (
    <Link className="account-action account-action--avatar" href="/account">
      {user.avatarUrl ? (
        <img src={user.avatarUrl} alt="" />
      ) : (
        <span className="account-action__initials" aria-hidden="true">
          {(user.displayName || user.username)
            .split(/\s+/u)
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase()}
        </span>
      )}
      <span className="sr-only">Account</span>
      <span className="account-chevron" aria-hidden="true">
        ⌄
      </span>
    </Link>
  ) : (
    <Link className="button button--compact button--primary" href="/login">
      Sign in
    </Link>
  );
}
