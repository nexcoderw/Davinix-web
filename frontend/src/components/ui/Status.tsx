import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "primary" | "success" | "warning" | "error";
}) {
  return <span className={`ui-badge ui-badge--${tone}`}>{children}</span>;
}

export function Divider({ label }: { label?: ReactNode }) {
  if (!label) return <hr className="ui-divider" />;
  return (
    <div className="ui-divider-with-label" role="separator">
      <span>{label}</span>
    </div>
  );
}

export function Progress({
  value,
  label = "Progress",
}: {
  value: number;
  label?: string;
}) {
  const safeValue = Math.min(100, Math.max(0, value));
  return (
    <div
      className="ui-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeValue}
    >
      <span style={{ width: `${safeValue}%` }} />
    </div>
  );
}
