"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { browserCurrentUser } from "@/lib/auth/client";
import { Icon } from "@/components/icons/Icon";

export function AccountNavAction() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    browserCurrentUser()
      .then(() => active && setSignedIn(true))
      .catch(() => active && setSignedIn(false));
    return () => {
      active = false;
    };
  }, []);
  if (signedIn === null)
    return (
      <span
        className="account-action account-action--loading"
        aria-label="Checking account"
      />
    );
  return signedIn ? (
    <Link className="account-action" href="/account">
      <Icon name="user" />
      <span>Account</span>
    </Link>
  ) : (
    <Link className="button button--compact button--primary" href="/login">
      Sign in
    </Link>
  );
}
