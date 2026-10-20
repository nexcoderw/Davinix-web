import Link from "next/link";
import { GlassPanel } from "@/components/GlassPanel";

export default function HomePage() {
  return (
    <main className="app-shell">
      <div className="ambient-glow ambient-glow--primary" aria-hidden="true" />
      <div
        className="ambient-glow ambient-glow--secondary"
        aria-hidden="true"
      />
      <GlassPanel className="welcome-panel">
        <span className="eyebrow">DANIVIX · BEYOND WATCHING</span>
        <h1>Stories become worlds.</h1>
        <p>
          A cinematic space to watch, enter, and create. Sign in to continue
          your journey across every screen.
        </p>
        <div className="button-row">
          <Link className="button button--primary" href="/login">
            Sign in
          </Link>
          <Link className="button button--secondary" href="/account">
            Open account
          </Link>
        </div>
      </GlassPanel>
    </main>
  );
}
