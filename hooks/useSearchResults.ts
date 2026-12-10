import type { SearchFiltersState } from "@/hooks/useSearchState";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { fetchSearchFeed, type SearchAnime } from "@/lib/api";
import { STALE_TIME } from "@/lib/query/client";
import { queryKeys } from "@/lib/query/keys";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useCallback } from "react";

const PER_PAGE = 17;

function normalizedFilters(filters: SearchFiltersState) {
  return {
    genres: filters.genres.map((genre) => genre.value),
    year: filters.year.value,
    season: filters.season.value,
    format: filters.format.value,
    status: filters.status.value,
    sort: filters.sort.value,
  };
}

export function useSearchResults(
  filters: SearchFiltersState,
  query: string,
) {
  const search = query.replace(/\+/g, " ").trim();
  const debouncedSearch = useDebouncedValue(search, 300);
  const filterValues = normalizedFilters(filters);

  const result = useInfiniteQuery({
    queryKey: queryKeys.anime.search({
      query: debouncedSearch,
      filters: filterValues,
      page: 1,
    }),
    queryFn: ({ pageParam, signal }) =>
      fetchSearchFeed({
        q: debouncedSearch,
        page: pageParam,
        perPage: PER_PAGE,
        genres: filterValues.genres,
        year: filterValues.year,
        season: filterValues.season,
        format: filterValues.format,
        status: filterValues.status,
        sort: filterValues.sort,
        signal,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage
        ? lastPage.pagination.page + 1
        : undefined,
    staleTime: STALE_TIME.search,
    placeholderData: keepPreviousData,
  });

  const results =
    (result.data?.pages.flatMap((page) => page.data) as
      | SearchAnime[]
      | undefined) ?? [];

  const loadMore = useCallback(() => {
    if (result.hasNextPage && !result.isFetchingNextPage) {
      void result.fetchNextPage();
    }
  }, [result]);

  return {
    results,
    loading: result.isPending,
    loadingMore: result.isFetchingNextPage,
    hasNextPage: result.hasNextPage,
    loadMore,
  };
}
