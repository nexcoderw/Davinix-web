"use client";

import { useEffect, useRef, useState } from "react";
import { browserCurrentUser } from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";
import { IncomingCallMonitor } from "@/components/calls/IncomingCallMonitor";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SiteSidebar } from "./SiteSidebar";
import { MobileNavigationDrawer } from "./MobileNavigationDrawer";

export function SiteShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<AuthenticatedUser | null | undefined>();
  const [sidebarCompact, setSidebarCompact] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    const profileUpdated = (event: Event) => {
      const updated = (event as CustomEvent<AuthenticatedUser>).detail;
      if (active && updated) setUser(updated);
    };
    window.addEventListener("danivix:profile-updated", profileUpdated);
    const profileCleared = () => {
      if (active) setUser(null);
    };
    window.addEventListener("danivix:profile-cleared", profileCleared);
    browserCurrentUser()
      .then((value) => active && setUser(value))
      .catch(() => active && setUser(null));
    return () => {
      active = false;
      window.removeEventListener("danivix:profile-updated", profileUpdated);
      window.removeEventListener("danivix:profile-cleared", profileCleared);
    };
  }, []);

  return (
    <div className="site-frame">
      <SiteSidebar
        user={user}
        compact={sidebarCompact}
        onToggle={() => setSidebarCompact((value) => !value)}
      />
      <div className="site-workspace">
        <SiteHeader
          user={user}
          userLoaded={true}
          onMenuClick={() => setDrawerOpen(true)}
          menuButtonRef={menuButtonRef}
        />
        <div className="site-content">{children}</div>
        <SiteFooter />
      </div>
      <MobileNavigationDrawer
        open={drawerOpen}
        user={user}
        onClose={() => setDrawerOpen(false)}
        triggerRef={menuButtonRef}
      />
      <IncomingCallMonitor />
    </div>
  );
}
