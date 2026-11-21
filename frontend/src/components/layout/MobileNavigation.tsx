import Link from "next/link";
import { Icon } from "@/components/icons/Icon";

const items = [
  { label: "Home", href: "/", icon: "home" as const },
  { label: "Stories", href: "/#recent-stories", icon: "library" as const },
  { label: "Write", href: "/studio", icon: "sparkles" as const },
  { label: "Account", href: "/account", icon: "user" as const },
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
