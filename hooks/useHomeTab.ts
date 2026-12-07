import { useEffect, useState } from "react";

export const HOME_TABS = ["TRENDING", "POPULAR", "TOP RATED"] as const;

export type HomeTab = (typeof HOME_TABS)[number];

const STORAGE_KEY = "home tab";
const MAX_AGE = 5 * 60 * 1000;

export function isHomeTab(value: unknown): value is HomeTab {
  return HOME_TABS.includes(value as HomeTab);
}

function readSavedTab(): HomeTab {
  if (typeof window === "undefined") return "TRENDING";

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return "TRENDING";

    const { tab, timestamp } = JSON.parse(raw) as {
      tab?: unknown;
      timestamp?: unknown;
    };

    if (
      isHomeTab(tab) &&
      typeof timestamp === "number" &&
      Date.now() - timestamp < MAX_AGE
    ) {
      return tab;
    }
  } catch {
    // Ignore malformed preferences and fall through to the default.
  }

  localStorage.removeItem(STORAGE_KEY);
  return "TRENDING";
}

export function useHomeTab() {
  const [activeTab, setActiveTab] = useState<HomeTab>(readSavedTab);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ tab: activeTab, timestamp: Date.now() }),
    );
  }, [activeTab]);

  return [activeTab, setActiveTab] as const;
}
