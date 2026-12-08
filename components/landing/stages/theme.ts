"use client";

import { useTheme } from "next-themes";

export function useStageTheme(): "light" | "dark" {
  const { resolvedTheme } = useTheme();
  // Assume dark until the stored preference resolves, so stages never paint
  // the light palette on a first visit.
  return resolvedTheme === "light" ? "light" : "dark";
}
