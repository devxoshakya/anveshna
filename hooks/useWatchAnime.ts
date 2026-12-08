import {
  fetchAnimeDetail,
  fetchAnimeEpisodeList,
  type AnimeDetail,
  type EpisodeSummary,
} from "@/lib/api";
import { useEffect, useState } from "react";

export function useWatchAnime(animeId: string) {
  const [animeInfo, setAnimeInfo] = useState<AnimeDetail | null>(null);
  const [episodeList, setEpisodeList] = useState<EpisodeSummary[]>([]);
  const [animeLoading, setAnimeLoading] = useState(true);
  const [animeError, setAnimeError] = useState<string | null>(null);

  useEffect(() => {
    if (!animeId) return;

    const controller = new AbortController();
    setAnimeLoading(true);
    setAnimeError(null);
    setAnimeInfo(null);
    setEpisodeList([]);

    fetchAnimeDetail(animeId, controller.signal)
      .then((anime) => {
        if (controller.signal.aborted) return;
        setAnimeInfo(anime);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setAnimeError(
          "Failed to load anime information. Please try again later.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setAnimeLoading(false);
      });

    fetchAnimeEpisodeList(animeId, "megaplay", controller.signal)
      .then((list) => {
        if (!controller.signal.aborted) {
          setEpisodeList(Array.isArray(list) ? list : []);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setEpisodeList([]);
      });

    return () => controller.abort();
  }, [animeId]);

  return { animeInfo, episodeList, animeLoading, animeError };
}
