import { fetchTrendingFeed, type AnimeSummary } from "@/lib/api";
import { useEffect, useState } from "react";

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
  const [animeList, setAnimeList] = useState<AnimeSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);

    fetchTrendingFeed(page, perPage, season, year, controller.signal)
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setAnimeList(data ?? []);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAnimeList([]);
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, perPage, season, year]);

  return { animeList, loading };
}
