"use client";

import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import { Icon } from "@/components/icons/Icon";
import type { AuthenticatedUser } from "@/lib/auth/types";
import { SiteSidebar } from "./SiteSidebar";

export function MobileNavigationDrawer({
  open,
  user,
  onClose,
  triggerRef,
}: {
  open: boolean;
  user?: AuthenticatedUser | null;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [open, onClose, triggerRef]);

  if (!open) return null;
  return (
    <div
      className="navigation-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      <button
        className="navigation-drawer__scrim"
        type="button"
        aria-label="Close navigation menu"
        onClick={onClose}
      />
      <div className="navigation-drawer__panel">
        <div className="navigation-drawer__header">
          <span>Navigation</span>
          <button
            ref={closeRef}
            className="icon-button"
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
        <SiteSidebar user={user} mobile onNavigate={onClose} />
      </div>
    </div>
  );
}
