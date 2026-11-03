import Link from "next/link";
import { AccountNavAction } from "./AccountNavAction";
import { Brand } from "./Brand";
import { DesktopNavigation } from "./DesktopNavigation";
import { HeaderSearch } from "./HeaderSearch";
import { ThemeToggle } from "./ThemeToggle";
import { Icon } from "@/components/icons/Icon";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Brand />
        <DesktopNavigation />
        <div className="header-actions">
          <HeaderSearch />
          <ThemeToggle />
          <Link
            className="icon-button"
            href="/notifications"
            aria-label="Notifications"
          >
            <Icon name="bell" />
          </Link>
          <AccountNavAction />
        </div>
      </div>
    </header>
  );
}
