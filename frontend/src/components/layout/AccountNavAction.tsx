"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { browserCurrentUser } from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";
import { Icon } from "@/components/icons/Icon";

export function AccountNavAction() {
  const [user, setUser] = useState<AuthenticatedUser | null | undefined>();
  useEffect(() => {
    let active = true;
    browserCurrentUser()
      .then((value) => active && setUser(value))
      .catch(() => active && setUser(null));
    return () => {
      active = false;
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
        <Icon name="user" />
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
