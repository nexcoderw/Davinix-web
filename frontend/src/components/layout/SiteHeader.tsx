import Link from "next/link";
import { AccountNavAction } from "./AccountNavAction";
import { Brand } from "./Brand";
import { DesktopNavigation } from "./DesktopNavigation";
import { ThemeToggle } from "./ThemeToggle";
import { Icon } from "@/components/icons/Icon";
import { HeaderSearch } from "./HeaderSearch";
import type { AuthenticatedUser } from "@/lib/auth/types";
import type { RefObject } from "react";

export function SiteHeader({
  user,
  userLoaded = false,
  onMenuClick,
  menuButtonRef,
}: {
  user?: AuthenticatedUser | null;
  userLoaded?: boolean;
  onMenuClick?: () => void;
  menuButtonRef?: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button
          ref={menuButtonRef}
          className="site-menu-button"
          type="button"
          aria-label="Open navigation menu"
          onClick={onMenuClick}
        >
          <Icon name="menu" />
        </button>
        <Brand />
        <DesktopNavigation />
        <HeaderSearch />
        <div className="header-actions">
          <ThemeToggle />
          <Link
            className="icon-button"
            href="/notifications"
            aria-label="Notifications"
          >
            <Icon name="bell" />
          </Link>
          <AccountNavAction
            userOverride={user}
            userOverrideLoaded={userLoaded}
          />
        </div>
      </div>
    </header>
  );
}
