import { env } from "@/lib/env";
import { apiGet } from "./client";
import {
  animeDetailSchema,
  compactFeedSchema,
  episodesSchema,
  expandedFeedSchema,
  homeFeedSchema,
  searchFeedSchema,
} from "./schemas";
import type {
  AnimeDetail,
  AnimeSummary,
  EpisodeStreams,
  EpisodeSummary,
  HomeFeed,
  Paginated,
  SearchAnime,
  TrendingAnime,
} from "./types";

const BASE_URL = env.anveshnaApiUrl;

function feedUrl(path: string, params: URLSearchParams) {
  return `${BASE_URL}${path}?${params.toString()}`;
}

export function fetchHomeFeed(signal?: AbortSignal) {
  return apiGet<unknown>(`${BASE_URL}/api/home`, { signal }).then((body) =>
    homeFeedSchema.parse(body) as HomeFeed,
  );
}

export interface TrendingFeedOptions {
  view?: "compact" | "expanded";
  page?: number;
  perPage?: number;
  season?: string;
  year?: string;
  signal?: AbortSignal;
}

export function fetchTrendingFeed(
  options: TrendingFeedOptions & { view: "compact" },
): Promise<Paginated<AnimeSummary>>;
export function fetchTrendingFeed(
  options?: TrendingFeedOptions,
): Promise<Paginated<TrendingAnime>>;
export function fetchTrendingFeed(
  options: TrendingFeedOptions = {},
): Promise<Paginated<TrendingAnime> | Paginated<AnimeSummary>> {
  const { view = "expanded", page = 1, perPage = 21, season, year, signal } =
    options;
  const params = new URLSearchParams({
    view,
    page: String(page),
    perPage: String(perPage),
    ...(season && { season }),
    ...(year && { year }),
  });

  return apiGet<unknown>(feedUrl("/api/trending", params), { signal }).then(
    (body) =>
      (view === "compact"
        ? compactFeedSchema.parse(body)
        : expandedFeedSchema.parse(body)) as
        | Paginated<TrendingAnime>
        | Paginated<AnimeSummary>,
  );
}

function fetchCompactFeed(
  path: string,
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<Paginated<AnimeSummary>> {
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
  });

  return apiGet<unknown>(feedUrl(path, params), { signal }).then(
    (body) => compactFeedSchema.parse(body) as Paginated<AnimeSummary>,
  );
}

export function fetchPopularFeed(
  page = 1,
  perPage = 24,
  signal?: AbortSignal,
) {
  return fetchCompactFeed("/api/popular", page, perPage, signal);
}

export function fetchTopRatedFeed(
  page = 1,
  perPage = 24,
  signal?: AbortSignal,
) {
  return fetchCompactFeed("/api/top-rated", page, perPage, signal);
}

export interface SearchFeedOptions {
  q?: string;
  page?: number;
  perPage?: number;
  genres?: string[];
  season?: string;
  year?: string;
  format?: string;
  status?: string;
  sort?: string;
  signal?: AbortSignal;
}

export function fetchSearchFeed(
  options: SearchFeedOptions = {},
): Promise<Paginated<SearchAnime>> {
  const {
    q,
    page = 1,
    perPage = 17,
    genres,
    season,
    year,
    format,
    status,
    sort,
    signal,
  } = options;
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
    ...(q && { q }),
    ...(season && { season }),
    ...(year && { year }),
    ...(format && { format }),
    ...(status && { status }),
    ...(sort && { sort }),
  });

  if (genres && genres.length > 0) {
    params.set("genres", genres.join(","));
  }

  return apiGet<unknown>(feedUrl("/api/search", params), { signal }).then(
    (body) => searchFeedSchema.parse(body) as Paginated<SearchAnime>,
  );
}

export function fetchAnimeDetail(
  animeId: string,
  signal?: AbortSignal,
): Promise<AnimeDetail> {
  return apiGet<unknown>(
    `${BASE_URL}/api/anime/${encodeURIComponent(animeId)}`,
    { signal },
  ).then(
    (body) => animeDetailSchema.parse(body).data as AnimeDetail,
  );
}

export function fetchAnimeEpisodeList(
  animeId: string,
  provider = "megaplay",
  signal?: AbortSignal,
): Promise<EpisodeSummary[]> {
  const params = new URLSearchParams({ provider, probe: "false" });

  return apiGet<unknown>(
    feedUrl(`/api/anime/${encodeURIComponent(animeId)}/episodes`, params),
    { signal },
  ).then(
    (body) =>
      episodesSchema.parse(body).data.episodes as EpisodeSummary[],
  );
}

export async function fetchAnimeStreams(
  animeId: string,
  episode: string | number,
  options: { provider?: string; type?: string; signal?: AbortSignal } = {},
): Promise<EpisodeStreams> {
  const { provider = "megaplay", type = "sub", signal } = options;
  const params = new URLSearchParams({ provider, type });
  const response = await apiGet<EpisodeStreams>(
    feedUrl(
      `/api/anime/${encodeURIComponent(animeId)}/episodes/${encodeURIComponent(
        String(episode),
      )}/streams`,
      params,
    ),
    // Stream probes block playback; give up early so the iframe fallback runs.
    { signal, timeout: 8000 },
  );

  return response?.data ?? response;
}
