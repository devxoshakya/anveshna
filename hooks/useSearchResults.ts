import type { SearchFiltersState } from "@/hooks/useSearchState";
import { fetchSearchFeed, type AnimeSummary } from "@/lib/api";
import { useCallback, useEffect, useState } from "react";

const PER_PAGE = 17;

function requestKey(filters: SearchFiltersState, query: string) {
  return JSON.stringify({
    query,
    genres: filters.genres.map((genre) => genre.value),
    year: filters.year.value,
    season: filters.season.value,
    format: filters.format.value,
    status: filters.status.value,
    sort: filters.sort.value,
  });
}

export function useSearchResults(
  filters: SearchFiltersState,
  query: string,
) {
  const key = requestKey(filters, query);
  const [pagination, setPagination] = useState({ key, page: 1 });
  const page = pagination.key === key ? pagination.page : 1;

  const [results, setResults] = useState<AnimeSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    if (page === 1) {
      setLoading(true);
      setHasNextPage(false);
      setResults([]);
    } else {
      setLoadingMore(true);
    }

    fetchSearchFeed({
      q: query.replace(/\+/g, " "),
      page,
      perPage: PER_PAGE,
      genres: filters.genres.map((genre) => genre.value),
      year: filters.year.value,
      season: filters.season.value,
      format: filters.format.value,
      status: filters.status.value,
      sort: filters.sort.value,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;

        setResults((previous) =>
          page === 1 ? result.data : [...previous, ...result.data],
        );
        setHasNextPage(result.pagination.hasNextPage);
      })
      .catch(() => {
        // A failed follow-up page keeps the pages already on screen.
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setLoading(false);
        setLoadingMore(false);
      });

    return () => controller.abort();
    // `key` captures every filter value used by the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, page]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasNextPage) return;
    setPagination({ key, page: page + 1 });
  }, [hasNextPage, key, loading, loadingMore, page]);

  return { results, loading, loadingMore, hasNextPage, loadMore };
}
