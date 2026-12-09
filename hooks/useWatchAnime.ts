import {
  fetchAnimeDetail,
  fetchAnimeEpisodeList,
  type AnimeDetail,
  type EpisodeSummary,
} from "@/lib/api";
import { STALE_TIME } from "@/lib/query/client";
import { queryKeys } from "@/lib/query/keys";
import { useQuery } from "@tanstack/react-query";

export function useWatchAnime(animeId: string) {
  const detail = useQuery({
    queryKey: queryKeys.anime.detail(animeId),
    queryFn: ({ signal }) => fetchAnimeDetail(animeId, signal),
    enabled: Boolean(animeId),
    staleTime: STALE_TIME.detail,
  });

  const episodes = useQuery({
    queryKey: queryKeys.anime.episodes(animeId),
    queryFn: ({ signal }) => fetchAnimeEpisodeList(animeId, "megaplay", signal),
    enabled: Boolean(animeId),
    staleTime: STALE_TIME.episodes,
  });

  return {
    animeInfo: (detail.data ?? null) as AnimeDetail | null,
    episodeList: (episodes.data ?? []) as EpisodeSummary[],
    animeLoading: detail.isPending,
    animeError: detail.isError
      ? "Failed to load anime information. Please try again later."
      : null,
  };
}
