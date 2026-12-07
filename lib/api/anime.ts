import { env } from "@/lib/env";
import { apiGet } from "./client";
import type {
  AnimeDetail,
  EpisodeStreams,
  EpisodeSummary,
  HomeFeed,
  FeedPage,
  AnimeSummary,
} from "./types";

const BASE_URL = env.anveshnaApiUrl;
const STREAM_TTL = 30 * 60 * 1000;

function feedUrl(path: string, params: URLSearchParams) {
  return `${BASE_URL}${path}?${params.toString()}`;
}

export function fetchHomeFeed(
  page = 1,
  perPage = 24,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
  });

  return apiGet<HomeFeed>(feedUrl("/api/home", params), {
    cacheKey: `home:${params.toString()}`,
    signal,
  });
}

export function fetchTrendingFeed(
  page = 1,
  perPage = 21,
  season?: string,
  year?: string,
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page),
    perPage: String(perPage),
    ...(season && { season }),
    ...(year && { year }),
  });

  return apiGet<FeedPage<AnimeSummary>>(feedUrl("/api/trending", params), {
    cacheKey: `trending:${params.toString()}`,
    signal,
  });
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

export function fetchSearchFeed(options: SearchFeedOptions = {}) {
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

  return apiGet<FeedPage<AnimeSummary>>(feedUrl("/api/search", params), {
    cacheKey: `search:${params.toString()}`,
    signal,
  });
}

function normalizeAnimeDetail(payload: any): AnimeDetail {
  const data = payload?.data ?? payload;
  if (!data || typeof data !== "object") return data;

  const firstStudio =
    (data.studios || []).find((studio: any) => studio?.name)?.name ?? null;

  return {
    ...data,
    seasonYear: data.year ?? data.seasonYear ?? null,
    averageScore: data.rating ?? data.averageScore ?? null,
    studios: firstStudio,
    relations: (data.relations || []).map((relation: any) =>
      relation?.media
        ? { ...relation.media, relationType: relation.relationType }
        : relation,
    ),
    recommendations: (data.recommendations || []).map((recommendation: any) =>
      recommendation?.media
        ? {
            ...recommendation.media,
            recommendationRating: recommendation.rating,
          }
        : recommendation,
    ),
  };
}

export async function fetchAnimeDetail(animeId: string, signal?: AbortSignal) {
  const response = await apiGet<any>(
    `${BASE_URL}/api/anime/${encodeURIComponent(animeId)}`,
    { cacheKey: `detail:${animeId}`, signal },
  );

  return normalizeAnimeDetail(response);
}

export async function fetchAnimeEpisodeList(
  animeId: string,
  provider = "megaplay",
  signal?: AbortSignal,
) {
  const params = new URLSearchParams({ provider, probe: "false" });
  const response = await apiGet<{ data?: { episodes?: EpisodeSummary[] } }>(
    feedUrl(`/api/anime/${encodeURIComponent(animeId)}/episodes`, params),
    { cacheKey: `episodes:${animeId}:${provider}`, signal },
  );

  return response?.data?.episodes ?? [];
}

export async function fetchAnimeStreams(
  animeId: string,
  episode: string | number,
  options: { provider?: string; type?: string } = {},
) {
  const { provider = "megaplay", type = "sub" } = options;
  const params = new URLSearchParams({ provider, type });
  const response = await apiGet<any>(
    feedUrl(
      `/api/anime/${encodeURIComponent(animeId)}/episodes/${encodeURIComponent(
        String(episode),
      )}/streams`,
      params,
    ),
    {
      cacheKey: `streams:${animeId}:${episode}:${provider}:${type}`,
      ttl: STREAM_TTL,
    },
  );

  return (response?.data ?? response) as EpisodeStreams;
}
