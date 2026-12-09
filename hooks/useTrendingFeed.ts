import {
  fetchTrendingFeed,
  type Pagination,
  type TrendingAnime,
} from "@/lib/api";
import { useEffect, useState } from "react";

interface TrendingFeedOptions {
  page: number;
  perPage: number;
  season: string;
  year: string;
}

const EMPTY_PAGINATION: Pagination = {
  page: 1,
  perPage: 21,
  hasNextPage: false,
  lastPage: 1,
  total: 0,
};

export function useTrendingFeed({
  page,
  perPage,
  season,
  year,
}: TrendingFeedOptions) {
  const [animeList, setAnimeList] = useState<TrendingAnime[]>([]);
  const [pagination, setPagination] = useState<Pagination>(EMPTY_PAGINATION);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);

    fetchTrendingFeed({
      view: "expanded",
      page,
      perPage,
      season,
      year,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setAnimeList(result.data as TrendingAnime[]);
        setPagination(result.pagination);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAnimeList([]);
        setPagination(EMPTY_PAGINATION);
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, perPage, season, year]);

  return { animeList, pagination, loading };
}
