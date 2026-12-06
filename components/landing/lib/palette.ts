export const PALETTE_EVENT = "anveshna:palette";

export function openPalette(query?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(PALETTE_EVENT, { detail: { query } }),
  );
}
