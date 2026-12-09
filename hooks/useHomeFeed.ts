import {
  fetchHomeFeed,
  fetchPopularFeed,
  fetchTopRatedFeed,
  fetchTrendingFeed,
  type AnimeSummary,
  type Pagination,
  type TopAiringAnime,
  type UpcomingAnime,
} from "@/lib/api";
import { useEffect, useState } from "react";
import type { HomeTab } from "@/hooks/useHomeTab";

const ERROR_MESSAGE = "An unexpected error occurred";
const EMPTY_PAGINATION: Pagination = {
  page: 1,
  perPage: 24,
  hasNextPage: true,
  lastPage: 1,
  total: 0,
};

const SECTION_FETCHERS: Record<
  HomeTab,
  (page: number, perPage: number, signal: AbortSignal) => Promise<unknown>
> = {
  TRENDING: (page, perPage, signal) =>
    fetchTrendingFeed({ view: "compact", page, perPage, signal }),
  POPULAR: (page, perPage, signal) => fetchPopularFeed(page, perPage, signal),
  "TOP RATED": (page, perPage, signal) =>
    fetchTopRatedFeed(page, perPage, signal),
};

export function useHomeFeed() {
  const [topAiring, setTopAiring] = useState<TopAiringAnime[]>([]);
  const [upcoming, setUpcoming] = useState<UpcomingAnime[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetchHomeFeed(controller.signal)
      .then(({ data }) => {
        setTopAiring(data.topAiring);
        setUpcoming(data.upcoming);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(ERROR_MESSAGE);
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { topAiring, upcoming, loading, error };
}

export function useHomeSection(tab: HomeTab, page: number, perPage: number) {
  const [anime, setAnime] = useState<AnimeSummary[]>([]);
  const [pagination, setPagination] = useState<Pagination>(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    SECTION_FETCHERS[tab](page, perPage, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        const feed = result as {
          data: AnimeSummary[];
          pagination: Pagination;
        };
        setAnime(feed.data);
        setPagination(feed.pagination);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(ERROR_MESSAGE);
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, perPage, tab]);

  return { anime, pagination, loading, error };
}
