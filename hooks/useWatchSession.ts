import type { AnimeDetail, EpisodeSummary } from "@/lib/api";
import { saveWatchHistoryItem } from "@/lib/watch-history";
import {
  buildEpisodes,
  isUnreleasedStatus,
  parseEpisodeNumber,
  resolveEpisode,
  type WatchEpisode,
} from "@/lib/watch/session";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface WatchSessionOptions {
  animeId: string;
  animeInfo: AnimeDetail | null;
  episodeList: EpisodeSummary[];
  animeLoading: boolean;
}

export function useWatchSession({
  animeId,
  animeInfo,
  episodeList,
  animeLoading,
}: WatchSessionOptions) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [episodeNumber, setEpisodeNumber] = useState(() =>
    parseEpisodeNumber(searchParams.get("ep")),
  );
  const [currentEpisode, setCurrentEpisode] = useState<WatchEpisode | null>(
    null,
  );
  const [episodeError, setEpisodeError] = useState<string | null>(null);
  const lastNextNavigationAtRef = useRef(0);

  const episodes = useMemo<WatchEpisode[]>(
    () => buildEpisodes({ animeId, anime: animeInfo, episodeList }),
    [animeInfo, animeId, episodeList],
  );

  const nextEpisode = episodes.find(
    (episode) => episode.episode === episodeNumber + 1,
  );

  const replaceEpisodeParam = useCallback(
    (number: number) => {
      if (!animeId) return;

      const currentParams = new URLSearchParams(searchParams.toString());
      currentParams.set("ep", number.toString());
      router.replace(`/watch/${animeId}?${currentParams.toString()}`, {
        scroll: false,
      });
    },
    [animeId, router, searchParams],
  );

  useEffect(() => {
    setEpisodeNumber(parseEpisodeNumber(searchParams.get("ep")));
  }, [searchParams]);

  useEffect(() => {
    const resolved = resolveEpisode(episodes, episodeNumber);

    if (!resolved) {
      setCurrentEpisode(null);
      if (!animeLoading && animeInfo) {
        setEpisodeError(
          isUnreleasedStatus(animeInfo.status)
            ? null
            : "No episodes were returned for this anime.",
        );
      }
      return;
    }

    setCurrentEpisode(resolved.episode);
    setEpisodeError(null);

    if (resolved.number !== episodeNumber) {
      setEpisodeNumber(resolved.number);
      replaceEpisodeParam(resolved.number);
    }
  }, [
    animeInfo,
    animeLoading,
    episodeNumber,
    episodes,
    replaceEpisodeParam,
  ]);

  const saveToWatchHistory = useCallback(
    (episode: WatchEpisode) => {
      if (!animeInfo) return;

      saveWatchHistoryItem(animeId, {
        episodeNumber: episode.episode,
        episodeId: episode.id,
        animeTitle:
          animeInfo.title?.english || animeInfo.title?.romaji || undefined,
        animeImage: animeInfo.image || animeInfo.cover || undefined,
        episodeImage: episode.image,
        cover: animeInfo.cover || undefined,
      });
    },
    [animeId, animeInfo],
  );

  useEffect(() => {
    if (currentEpisode && animeInfo) {
      saveToWatchHistory(currentEpisode);
    }
  }, [currentEpisode, animeInfo, saveToWatchHistory]);

  const handleEpisodeSelect = useCallback(
    (episodeId: string) => {
      const episode = episodes.find((entry) => entry.id === episodeId);
      if (!episode) return;

      setEpisodeNumber(episode.episode);
      setCurrentEpisode(episode);
      replaceEpisodeParam(episode.episode);
    },
    [episodes, replaceEpisodeParam],
  );

  const goToPreviousEpisode = useCallback(() => {
    if (episodeNumber <= 1) return;

    const previous = episodes.find(
      (episode) => episode.episode === episodeNumber - 1,
    );
    if (previous) handleEpisodeSelect(previous.id);
  }, [episodeNumber, episodes, handleEpisodeSelect]);

  const goToNextEpisode = useCallback(() => {
    const now = Date.now();
    // Guard against duplicate ended/iframe complete messages navigating twice.
    if (now - lastNextNavigationAtRef.current < 1500) return;

    const next = episodes.find(
      (episode) => episode.episode === episodeNumber + 1,
    );
    if (next) {
      lastNextNavigationAtRef.current = now;
      handleEpisodeSelect(next.id);
    }
  }, [episodeNumber, episodes, handleEpisodeSelect]);

  return {
    episodes,
    episodeNumber,
    currentEpisode,
    episodeError,
    nextEpisode,
    handleEpisodeSelect,
    goToPreviousEpisode,
    goToNextEpisode,
  };
}
