"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { label: "Home", href: "/", active: (path: string) => path === "/" },
  {
    label: "Movies",
    href: "/movies",
    active: (path: string) => path === "/movies",
  },
  {
    label: "Series",
    href: "/series",
    active: (path: string) => path.startsWith("/series"),
  },
  {
    label: "AI Studio",
    href: "/studio",
    active: (path: string) => path.startsWith("/studio"),
  },
  {
    label: "Community",
    href: "/community",
    active: (path: string) =>
      path.startsWith("/community") || path.startsWith("/creators"),
  },
] as const;

export function DesktopNavigation() {
  const pathname = usePathname() ?? "/";
  return (
    <nav className="desktop-nav" aria-label="Primary navigation">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item.active(pathname) ? "page" : undefined}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
