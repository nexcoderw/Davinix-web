import { GlassPanel } from "./components/GlassPanel";

export function App() {
  return (
    <main className="app-shell">
      <div className="ambient-glow ambient-glow--primary" aria-hidden="true" />
      <div
        className="ambient-glow ambient-glow--secondary"
        aria-hidden="true"
      />

      <GlassPanel className="welcome-panel">
        <span className="eyebrow">DANIVIX WEB</span>
        <h1>Cinematic stories, built for every screen.</h1>
        <p>
          The web experience is ready for API-backed authentication, discovery,
          playback, community, and creator tools.
        </p>
        <p className="foundation-status" role="status">
          Web foundation ready
        </p>
      </GlassPanel>
    </main>
  );
}
