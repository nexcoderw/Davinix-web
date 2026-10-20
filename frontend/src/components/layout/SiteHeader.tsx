import Link from "next/link";
import { AccountNavAction } from "./AccountNavAction";
import { Brand } from "./Brand";
import { Icon } from "@/components/icons/Icon";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Explore", href: "/#catalog" },
  { label: "Search", href: "/#catalog" },
  { label: "Create", href: "/#create" },
  { label: "My Library", href: "/account" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Primary navigation">
          {navigation.map((item) => (
            <Link key={item.label} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link
            className="icon-button"
            href="/#catalog"
            aria-label="Search catalog"
          >
            <Icon name="search" />
          </Link>
          <AccountNavAction />
        </div>
      </div>
    </header>
  );
}
