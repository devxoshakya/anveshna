import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  fetchHomeFeed,
  fetchPopularFeed,
  fetchTopRatedFeed,
  fetchTrendingFeed,
  type AnimeSummary,
  type Paginated,
  type TopAiringAnime,
  type UpcomingAnime,
} from "@/lib/api";
import { queryKeys } from "@/lib/query/keys";
import { STALE_TIME } from "@/lib/query/client";
import type { HomeTab } from "@/hooks/useHomeTab";

const ERROR_MESSAGE = "An unexpected error occurred";

export function useHomeFeed() {
  const query = useQuery({
    queryKey: queryKeys.anime.home(),
    queryFn: ({ signal }) => fetchHomeFeed(signal),
    staleTime: STALE_TIME.home,
  });

  return {
    topAiring: (query.data?.data.topAiring ?? []) as TopAiringAnime[],
    upcoming: (query.data?.data.upcoming ?? []) as UpcomingAnime[],
    loading: query.isPending,
    error: query.isError ? ERROR_MESSAGE : null,
  };
}

export function homeSectionQuery(
  tab: HomeTab,
  page: number,
  perPage: number,
) {
  const queryKey =
    tab === "TRENDING"
      ? queryKeys.anime.trending({
          view: "compact",
          page,
          perPage,
          season: null,
          year: null,
        })
      : tab === "POPULAR"
        ? queryKeys.anime.popular({ page, perPage })
        : queryKeys.anime.topRated({ page, perPage });

  return {
    queryKey,
    queryFn: ({ signal }: { signal: AbortSignal }): Promise<Paginated<AnimeSummary>> => {
      if (tab === "TRENDING") {
        return fetchTrendingFeed({ view: "compact", page, perPage, signal });
      }
      if (tab === "POPULAR") {
        return fetchPopularFeed(page, perPage, signal);
      }
      return fetchTopRatedFeed(page, perPage, signal);
    },
    staleTime:
      tab === "TRENDING" ? STALE_TIME.trending : STALE_TIME.popular,
    placeholderData: keepPreviousData,
  };
}

export function useHomeSection(tab: HomeTab, page: number, perPage: number) {
  const query = useQuery(homeSectionQuery(tab, page, perPage));

  return {
    anime: (query.data?.data ?? []) as AnimeSummary[],
    pagination: query.data?.pagination,
    loading: query.isPending,
    error: query.isError ? ERROR_MESSAGE : null,
  };
}
