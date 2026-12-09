import { getMediaHref } from "@/lib/utils";

export interface MediaSummary {
  id?: string | number;
  href?: string;
  external: boolean;
  title: string;
  romaji?: string;
  native?: string;
  image?: string;
  banner?: string;
  year?: string | number;
  format?: string;
  status?: string;
  episodes?: number;
  currentEpisode?: number;
  rating?: number;
  popularity?: number;
  duration?: number;
  description: string;
  color: string;
  genres: string[];
  malId?: string;
  anilistId?: string;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function count(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function titleOf(raw: any): { title: string; romaji?: string; native?: string } {
  const rawTitle = raw?.title;
  if (typeof rawTitle === "string") {
    return { title: text(rawTitle) || "Untitled" };
  }

  const english = text(rawTitle?.english);
  const userPreferred = text(rawTitle?.userPreferred);
  const romaji = text(rawTitle?.romaji);

  return {
    title: english || userPreferred || romaji || "Untitled",
    romaji,
    native: text(rawTitle?.native),
  };
}

export function topRated<T extends { rating?: number | null }>(
  items: T[],
  limit: number,
): T[] {
  return [...items]
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, limit);
}

export function toMediaSummary(raw: any): MediaSummary {
  const { title, romaji, native } = titleOf(raw);
  const image = text(raw?.image);
  const format = text(raw?.format)?.toUpperCase();
  const id = raw?.id ?? raw?.alId ?? raw?.malId;
  const href =
    id !== undefined ? getMediaHref({ id, format, type: raw?.type }) : undefined;
  const year = raw?.year ?? raw?.startDate?.year;

  return {
    id,
    href,
    external: Boolean(href?.startsWith("http")),
    title,
    romaji,
    native,
    image,
    banner: text(raw?.cover) || image,
    year: year === null || year === undefined || year === "" ? undefined : year,
    format,
    status: text(raw?.status),
    episodes: count(raw?.totalEpisodes),
    currentEpisode: count(raw?.currentEpisode),
    rating: count(raw?.rating),
    popularity: count(raw?.popularity),
    duration: count(raw?.duration),
    description: String(raw?.description || "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
    color: text(raw?.color) || "var(--primary)",
    genres: Array.isArray(raw?.genres)
      ? raw.genres.filter(
          (genre: unknown): genre is string => typeof genre === "string",
        )
      : [],
    malId: raw?.malId ? String(raw.malId) : undefined,
    anilistId:
      raw?.alId !== undefined
        ? String(raw.alId)
        : id !== undefined
          ? String(id)
          : undefined,
  };
}
