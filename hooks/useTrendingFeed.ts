import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchTrendingFeed, type Pagination, type TrendingAnime } from "@/lib/api";
import { STALE_TIME } from "@/lib/query/client";
import { queryKeys } from "@/lib/query/keys";

interface TrendingFeedOptions {
  page: number;
  perPage: number;
  season: string;
  year: string;
}

export function useTrendingFeed({
  page,
  perPage,
  season,
  year,
}: TrendingFeedOptions) {
  const query = useQuery({
    queryKey: queryKeys.anime.trending({
      view: "expanded",
      page,
      perPage,
      season,
      year,
    }),
    queryFn: ({ signal }) =>
      fetchTrendingFeed({
        view: "expanded",
        page,
        perPage,
        season,
        year,
        signal,
      }),
    staleTime: STALE_TIME.trending,
    placeholderData: keepPreviousData,
  });

  return {
    animeList: (query.data?.data ?? []) as TrendingAnime[],
    pagination: query.data?.pagination as Pagination | undefined,
    loading: query.isPending,
  };
}
