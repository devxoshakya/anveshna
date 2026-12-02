import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getMediaHref(media: {
  id?: string | number;
  format?: string | null;
  type?: string | null;
}) {
  const kind = (media.format || media.type || "").toUpperCase();
  const isManga =
    kind === "MANGA" || kind === "NOVEL" || kind === "ONE_SHOT";

  return isManga
    ? `https://anilist.co/manga/${media.id}`
    : `/watch/${media.id}`;
}
