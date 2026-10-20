import Link from "next/link";
import { Icon } from "@/components/icons/Icon";

const items = [
  { label: "Home", href: "/", icon: "home" as const },
  { label: "Explore", href: "/#catalog", icon: "compass" as const },
  { label: "Search", href: "/#catalog", icon: "search" as const },
  { label: "Create", href: "/#create", icon: "sparkles" as const },
  { label: "Library", href: "/account", icon: "library" as const },
];

export function MobileNavigation() {
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      {items.map((item) => (
        <Link key={item.label} href={item.href}>
          <Icon name={item.icon} />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
