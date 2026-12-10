import type { AnimeDetail, EpisodeSummary } from "@/lib/api";
import { saveWatchHistoryItem } from "@/lib/watch-history";
import {
  buildEpisodes,
  isUnreleasedStatus,
  parseEpisodeNumber,
  resolveEpisode,
  type WatchEpisode,
} from "@/lib/watch/session";
import { useSearchParams } from "next/navigation";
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
  const searchParams = useSearchParams();
  const episodeParam = searchParams.get("ep");
  const requestedEpisode = parseEpisodeNumber(episodeParam);
  const [episodeError, setEpisodeError] = useState<string | null>(null);
  const lastNextNavigationAtRef = useRef(0);

  const episodes = useMemo<WatchEpisode[]>(
    () => buildEpisodes({ animeId, anime: animeInfo, episodeList }),
    [animeInfo, animeId, episodeList],
  );

  const resolved = useMemo(
    () => resolveEpisode(episodes, requestedEpisode),
    [episodes, requestedEpisode],
  );
  const episodeNumber = resolved?.number ?? requestedEpisode;
  const currentEpisode = resolved?.episode ?? null;
  const nextEpisode = episodes.find(
    (episode) => episode.episode === episodeNumber + 1,
  );

  const replaceEpisodeParam = useCallback((number: number) => {
    const params = new URLSearchParams(window.location.search);
    params.set("ep", number.toString());
    const next = `${window.location.pathname}?${params.toString()}`;

    // Native history keeps the router in sync without a server round-trip,
    // so switching episodes is instant and cannot hijack another link click.
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, "", next);
    }
  }, []);

  // Keep `ep` in the URL from the first render and correct it when the
  // requested episode does not exist.
  useEffect(() => {
    if (!episodeParam) {
      replaceEpisodeParam(requestedEpisode);
      return;
    }

    const target = resolved?.number;
    if (target !== undefined && episodeParam !== String(target)) {
      replaceEpisodeParam(target);
    }
  }, [episodeParam, replaceEpisodeParam, requestedEpisode, resolved]);

  useEffect(() => {
    if (resolved) {
      setEpisodeError(null);
      return;
    }

    if (!animeLoading && animeInfo) {
      setEpisodeError(
        isUnreleasedStatus(animeInfo.status)
          ? null
          : "No episodes were returned for this anime.",
      );
    }
  }, [animeInfo, animeLoading, resolved]);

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

      replaceEpisodeParam(episode.episode);
    },
    [episodes, replaceEpisodeParam],
  );

  const goToPreviousEpisode = useCallback(() => {
    // Read the URL instead of render state so rapid Prev/Next clicks act on the
    // episode that is actually in the address bar.
    const current = parseEpisodeNumber(
      new URLSearchParams(window.location.search).get("ep"),
    );
    if (current <= 1) return;

    const previous = episodes.find((episode) => episode.episode === current - 1);
    if (previous) handleEpisodeSelect(previous.id);
  }, [episodes, handleEpisodeSelect]);

  const goToNextEpisode = useCallback(() => {
    const now = Date.now();
    // Guard against duplicate ended/iframe complete messages navigating twice.
    if (now - lastNextNavigationAtRef.current < 1500) return;

    const current = parseEpisodeNumber(
      new URLSearchParams(window.location.search).get("ep"),
    );
    const next = episodes.find((episode) => episode.episode === current + 1);
    if (next) {
      lastNextNavigationAtRef.current = now;
      handleEpisodeSelect(next.id);
    }
  }, [episodes, handleEpisodeSelect]);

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
