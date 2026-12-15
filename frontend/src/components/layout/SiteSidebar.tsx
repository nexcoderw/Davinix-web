"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons/Icon";
import type { AuthenticatedUser } from "@/lib/auth/types";

type NavigationItem = {
  label: string;
  href: string;
  icon:
    | "home"
    | "compass"
    | "library"
    | "bookmark"
    | "film"
    | "message"
    | "bell"
    | "user"
    | "sparkles";
  active: (path: string) => boolean;
};

const publicItems: NavigationItem[] = [
  { label: "Home", href: "/", icon: "home", active: (path) => path === "/" },
  {
    label: "Discover",
    href: "/explore",
    icon: "compass",
    active: (path) => path.startsWith("/explore") || path.startsWith("/search"),
  },
];

const readingItems: NavigationItem[] = [
  {
    label: "My library",
    href: "/library",
    icon: "library",
    active: (path) => path === "/library",
  },
  {
    label: "Reading history",
    href: "/watch-history",
    icon: "film",
    active: (path) => path === "/watch-history",
  },
  {
    label: "Saved stories",
    href: "/my-list",
    icon: "bookmark",
    active: (path) => path === "/my-list",
  },
];

const communityItems: NavigationItem[] = [
  {
    label: "Community",
    href: "/community",
    icon: "message",
    active: (path) =>
      path.startsWith("/community") || path.startsWith("/creators"),
  },
  {
    label: "Messages",
    href: "/messages",
    icon: "message",
    active: (path) => path.startsWith("/messages"),
  },
];

const accountItems: NavigationItem[] = [
  {
    label: "Notifications",
    href: "/notifications",
    icon: "bell",
    active: (path) => path.startsWith("/notifications"),
  },
  {
    label: "Profile",
    href: "/account",
    icon: "user",
    active: (path) => path.startsWith("/account"),
  },
  {
    label: "Write",
    href: "/studio",
    icon: "sparkles",
    active: (path) =>
      path.startsWith("/studio") || path.startsWith("/stories/manage"),
  },
];

function NavigationGroup({
  label,
  items,
  compact,
  onNavigate,
}: {
  label: string;
  items: NavigationItem[];
  compact: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname() ?? "/";
  return (
    <div className="site-sidebar__group">
      <span className="site-sidebar__group-label">{label}</span>
      <nav aria-label={label}>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={item.active(pathname) ? "is-active" : undefined}
            aria-current={item.active(pathname) ? "page" : undefined}
            title={compact ? item.label : undefined}
            onClick={onNavigate}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function SiteSidebar({
  user,
  compact = false,
  mobile = false,
  onToggle,
  onNavigate,
}: {
  user?: AuthenticatedUser | null;
  compact?: boolean;
  mobile?: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  return (
    <aside
      className={`site-sidebar${compact ? " is-compact" : ""}${mobile ? " site-sidebar--mobile" : ""}`}
    >
      <div className="site-sidebar__top">
        <span className="site-sidebar__eyebrow">DANIVIX</span>
        <button
          className="site-sidebar__toggle"
          type="button"
          aria-label={compact ? "Expand navigation" : "Collapse navigation"}
          aria-expanded={!compact}
          onClick={onToggle}
        >
          <span aria-hidden="true">{compact ? "→" : "←"}</span>
        </button>
      </div>
      <div className="site-sidebar__scroll">
        <NavigationGroup
          label="Main"
          items={publicItems}
          compact={compact}
          onNavigate={onNavigate}
        />
        {user ? (
          <>
            <NavigationGroup
              label="Reading"
              items={readingItems}
              compact={compact}
              onNavigate={onNavigate}
            />
            <NavigationGroup
              label="Community"
              items={communityItems}
              compact={compact}
              onNavigate={onNavigate}
            />
            <NavigationGroup
              label="Account"
              items={accountItems}
              compact={compact}
              onNavigate={onNavigate}
            />
          </>
        ) : null}
      </div>
    </aside>
  );
}

export { publicItems, readingItems, communityItems, accountItems };
