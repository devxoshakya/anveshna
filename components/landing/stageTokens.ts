import type { LookTokens } from "@/components/stageshow/kit";

/**
 * The stages are product shots of Anveshna. They use the kit's real geometry
 * but borrow the landing page's warm paper palette, so the fake UI and the
 * page around it read as one product rather than a screenshot in a box.
 */
export function stageTokens(theme: "light" | "dark"): LookTokens {
  if (theme === "dark") {
    return {
      "--ss-canvas": "#0b0b0b",
      "--ss-surface": "#1c1c1c",
      "--ss-chrome": "#242424",
      "--ss-well": "#111111",
      "--ss-raised": "#262626",

      "--ss-ink-1": "rgba(255, 255, 255, 0.05)",
      "--ss-ink-2": "rgba(255, 255, 255, 0.08)",
      "--ss-ink-3": "rgba(255, 255, 255, 0.12)",
      "--ss-ink-4": "rgba(255, 255, 255, 0.16)",
      "--ss-ink-5": "rgba(255, 255, 255, 0.24)",
      "--ss-fill": "#303030",

      "--ss-line": "rgba(255, 255, 255, 0.10)",
      "--ss-line-faint": "rgba(255, 255, 255, 0.06)",
      "--ss-text": "#a3a3a3",
      "--ss-text-strong": "#fafafa",
      "--ss-text-faint": "#737373",
      "--ss-icon": "#a3a3a3",
      "--ss-icon-faint": "#5c5c5c",

      "--ss-accent": "#fafafa",
      "--ss-accent-soft": "rgba(255, 255, 255, 0.12)",
      "--ss-accent-text": "#fafafa",
      "--ss-accent-2": "#aaff00",
      "--ss-success": "#aaff00",
      "--ss-success-soft": "rgba(170, 255, 0, 0.16)",
      "--ss-success-text": "#c8ff66",
      "--ss-warning": "#f5c542",
      "--ss-warning-soft": "rgba(245, 197, 66, 0.16)",
      "--ss-warning-text": "#f7d77c",
      "--ss-danger": "#ff7a6e",
      "--ss-danger-soft": "rgba(255, 122, 110, 0.16)",
      "--ss-danger-text": "#ff9d94",

      "--ss-shadow-window":
        "0 0 0 1px rgba(255, 255, 255, 0.10), 0 6px 20px rgba(0, 0, 0, 0.5)",
      "--ss-shadow-hero":
        "0 0 0 1px rgba(255, 255, 255, 0.10), 0 40px 90px -20px rgba(0, 0, 0, 0.9), 0 22px 44px -28px rgba(0, 0, 0, 0.8)",
      "--ss-shadow-satellite":
        "0 0 0 1px rgba(255, 255, 255, 0.10), 0 18px 44px -12px rgba(0, 0, 0, 0.8)",
      "--ss-shadow-float":
        "0 0 0 1px rgba(255, 255, 255, 0.12), 0 8px 26px rgba(0, 0, 0, 0.55), 0 18px 50px rgba(0, 0, 0, 0.4)",
      "--ss-shadow-card": "0 1px 2px rgba(0, 0, 0, 0.4)",

      "--ss-radius-window": "14px",
      "--ss-radius-lg": "12px",
      "--ss-radius-md": "8px",
      "--ss-font": "var(--font-nunito), system-ui, sans-serif",
    };
  }

  return {
    "--ss-canvas": "#f4ecdd",
    "--ss-surface": "#fffaf0",
    "--ss-chrome": "#f1e7d5",
    "--ss-well": "#efe5d4",
    "--ss-raised": "#fffdf7",

    "--ss-ink-1": "rgba(61, 48, 30, 0.045)",
    "--ss-ink-2": "rgba(61, 48, 30, 0.07)",
    "--ss-ink-3": "rgba(61, 48, 30, 0.10)",
    "--ss-ink-4": "rgba(61, 48, 30, 0.14)",
    "--ss-ink-5": "rgba(61, 48, 30, 0.20)",
    "--ss-fill": "#eadfce",

    "--ss-line": "rgba(74, 58, 36, 0.12)",
    "--ss-line-faint": "rgba(74, 58, 36, 0.07)",
    "--ss-text": "#796b56",
    "--ss-text-strong": "#2f2a21",
    "--ss-text-faint": "#a2947e",
    "--ss-icon": "#8d7e68",
    "--ss-icon-faint": "#cbbda7",

    "--ss-accent": "#c07a45",
    "--ss-accent-soft": "rgba(192, 122, 69, 0.14)",
    "--ss-accent-text": "#8a4f27",
    "--ss-accent-2": "#8fae7d",
    "--ss-success": "#6f8f5f",
    "--ss-success-soft": "rgba(111, 143, 95, 0.14)",
    "--ss-success-text": "#4f6b43",
    "--ss-warning": "#c08a3e",
    "--ss-warning-soft": "rgba(192, 138, 62, 0.14)",
    "--ss-warning-text": "#8a5d25",
    "--ss-danger": "#b65c4a",
    "--ss-danger-soft": "rgba(182, 92, 74, 0.12)",
    "--ss-danger-text": "#8f3f30",

    "--ss-shadow-window":
      "0 0 0 1px rgba(74, 58, 36, 0.07), 0 4px 16px rgba(74, 58, 36, 0.10)",
    "--ss-shadow-hero":
      "0 0 0 1px rgba(74, 58, 36, 0.08), 0 30px 60px -18px rgba(74, 58, 36, 0.35), 0 18px 36px -22px rgba(74, 58, 36, 0.25)",
    "--ss-shadow-satellite":
      "0 0 0 1px rgba(74, 58, 36, 0.07), 0 16px 38px -12px rgba(74, 58, 36, 0.30)",
    "--ss-shadow-float":
      "0 0 0 1px rgba(74, 58, 36, 0.08), 0 8px 24px rgba(74, 58, 36, 0.14), 0 20px 48px rgba(74, 58, 36, 0.10)",
    "--ss-shadow-card": "0 1px 2px rgba(74, 58, 36, 0.05)",

    "--ss-radius-window": "14px",
    "--ss-radius-lg": "12px",
    "--ss-radius-md": "8px",
    "--ss-font": "var(--font-nunito), system-ui, sans-serif",
  };
}
