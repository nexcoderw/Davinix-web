"use client";

import { useEffect, useState } from "react";

type ThemeName = "dark" | "light";

function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName>("dark");

  useEffect(() => {
    const activeTheme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(activeTheme);
  }, []);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    applyTheme(nextTheme);
    try {
      window.localStorage.setItem("danivix-theme", nextTheme);
    } catch {
      // The visual preference still applies when storage is unavailable.
    }
  }

  const nextThemeLabel = theme === "dark" ? "light" : "dark";

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      aria-label={`Use ${nextThemeLabel} mode`}
      title={`Use ${nextThemeLabel} mode`}
    >
      <span className="theme-toggle__sun" aria-hidden="true" />
      <span className="theme-toggle__moon" aria-hidden="true" />
    </button>
  );
}
