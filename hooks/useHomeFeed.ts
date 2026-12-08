import { fetchHomeFeed, type AnimeSummary } from "@/lib/api";
import { useEffect, useState } from "react";

export interface HomeSections {
  trending: AnimeSummary[];
  popular: AnimeSummary[];
  topRated: AnimeSummary[];
  topAiring: AnimeSummary[];
  upcoming: AnimeSummary[];
}

const EMPTY_SECTIONS: HomeSections = {
  trending: [],
  popular: [],
  topRated: [],
  topAiring: [],
  upcoming: [],
};

const SIDEBAR_LIMIT = 6;
const ERROR_MESSAGE = "An unexpected error occurred";

export function useHomeFeed(page: number, perPage: number) {
  const [sections, setSections] = useState<HomeSections>(EMPTY_SECTIONS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetchHomeFeed(page, Math.ceil(perPage * 1.4), controller.signal)
      .then(({ data }) => {
        setSections({
          trending: data.trending.slice(0, perPage),
          popular: data.popular.slice(0, perPage),
          topRated: data.topRated.slice(0, perPage),
          topAiring: data.topAiring.slice(0, SIDEBAR_LIMIT),
          upcoming: data.upcoming.slice(0, SIDEBAR_LIMIT),
        });
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(ERROR_MESSAGE);
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, perPage]);

  return { sections, loading, error };
}
