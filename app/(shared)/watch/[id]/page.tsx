"use client";
import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fetchAnimeDetail, fetchAnimeEpisodeList, type EpisodeSummary } from "@/lib/api";
import { saveWatchHistoryItem } from "@/lib/watch-history";
import {
  buildEpisodes,
  isUnreleasedStatus,
  parseEpisodeNumber,
  resolveEpisode,
  type WatchEpisode,
} from "@/lib/watch/session";
import { UnifiedPlayer } from "@/components/watch/video/UnifiedPlayer";
import { MediaSource } from "@/components/watch/video/MediaSource";
import { EpisodeList } from "@/components/watch/EpisodeList";
import { WatchAnimeData } from "@/components/watch/WatchAnimeData";
import { AnimeDataList } from "@/components/watch/AnimeDataList";
import { UnreleasedHero } from "@/components/watch/UnreleasedHero";
import { ArrowLeft } from "lucide-react";
import Loader from "@/app/loading";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

interface AnimeInfo {
  id: string | number;
  title: {
    english?: string | null;
    romaji?: string | null;
    userPreferred?: string | null;
  };
  episodes?: number | null;
  totalEpisodes?: number | null;
  image?: string | null;
  cover?: string | null;
  description?: string | null;
  status?: string | null;
  malId?: string | number | null;
  [key: string]: any;
}

export default function WatchPage({ params }: PageProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // State management
  const [animeId, setAnimeId] = useState<string>("");
  const [episodeNumber, setEpisodeNumber] = useState<number>(1);
  const [animeInfo, setAnimeInfo] = useState<AnimeInfo | null>(null);
  const [episodeList, setEpisodeList] = useState<EpisodeSummary[]>([]);
  const [currentEpisode, setCurrentEpisode] = useState<WatchEpisode | null>(null);
  const [animeLoading, setAnimeLoading] = useState(true);
  const [animeError, setAnimeError] = useState<string | null>(null);
  const [episodeError, setEpisodeError] = useState<string | null>(null);
  const [serverName, setServerName] = useState<string>("hls");
  const [language, setLanguage] = useState<string>("sub");
  const [downloadLink, setDownloadLink] = useState<string>("");
  const lastNextNavigationAtRef = useRef(0);

  // Use the megaplay episode list when available, otherwise fall back to placeholder episodes.
  const episodes = useMemo<WatchEpisode[]>(
    () =>
      buildEpisodes({
        animeId,
        anime: animeInfo,
        episodeList,
      }),
    [animeInfo, animeId, episodeList]
  );

  const nextEpisode = episodes.find(
    (episode) => episode.episode === episodeNumber + 1,
  );

  // Resolve params and query parameters
  useEffect(() => {
    async function resolveParams() {
      try {
        const resolvedParams = await params;
        setAnimeId(resolvedParams.id);

        // Get episode number from query param or default to 1
        const epParam = searchParams.get("ep");
        setEpisodeNumber(parseEpisodeNumber(epParam));

        // If no ep parameter exists, add ?ep=1 to the URL
        if (!epParam) {
          const currentParams = new URLSearchParams(searchParams.toString());
          currentParams.set("ep", "1");
          router.replace(
            `/watch/${resolvedParams.id}?${currentParams.toString()}`,
            { scroll: false }
          );
        }
      } catch (err) {
        setAnimeError("Failed to load page parameters.");
        setAnimeLoading(false);
      }
    }

    resolveParams();
  }, [params, searchParams, router]);

  useEffect(() => {
    if (!animeId) return;

    const controller = new AbortController();

    async function fetchData() {
      setAnimeLoading(true);
      try {
        const animeData = await fetchAnimeDetail(animeId, controller.signal);
        if (controller.signal.aborted) return;
        setAnimeInfo(animeData);
        setAnimeError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setAnimeError("Failed to load anime information. Please try again later.");
      } finally {
        if (!controller.signal.aborted) setAnimeLoading(false);
      }
    }

    fetchData();

    return () => controller.abort();
  }, [animeId]);

  useEffect(() => {
    if (!animeId) return;

    const controller = new AbortController();
    setEpisodeList([]);
    setEpisodeError(null);

    fetchAnimeEpisodeList(animeId, "megaplay", controller.signal)
      .then((list) => {
        if (!controller.signal.aborted) {
          setEpisodeList(Array.isArray(list) ? list : []);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setEpisodeList([]);
        }
      });

    return () => controller.abort();
  }, [animeId]);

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

      if (animeId) {
        const currentParams = new URLSearchParams(searchParams.toString());
        currentParams.set("ep", resolved.number.toString());
        router.replace(`/watch/${animeId}?${currentParams.toString()}`, {
          scroll: false,
        });
      }
    }
  }, [
    animeId,
    episodeNumber,
    episodes,
    animeLoading,
    animeInfo,
    router,
    searchParams,
  ]);

  // Save to watch history - separate function
  const saveToWatchHistory = useCallback((episode: WatchEpisode) => {
    if (!animeInfo || !episode) return;

    saveWatchHistoryItem(animeId, {
      episodeNumber: episode.episode,
      episodeId: episode.id,
      animeTitle: animeInfo.title?.english || animeInfo.title?.romaji || undefined,
      animeImage: animeInfo.image || animeInfo.cover || undefined,
      episodeImage: episode.image,
      cover: animeInfo.cover || undefined,
    });
  }, [animeId, animeInfo]);

  // Save to history whenever currentEpisode changes (including page load)
  useEffect(() => {
    if (currentEpisode && animeInfo) {
      saveToWatchHistory(currentEpisode);
    }
  }, [currentEpisode, animeInfo, saveToWatchHistory]);

  useEffect(() => {
    setDownloadLink("");
  }, [currentEpisode?.id]);

  // Handle episode selection
  const handleEpisodeSelect = useCallback(
    (episodeId: string) => {
      const episode = episodes.find((ep) => ep.id === episodeId);
      if (episode) {
        setEpisodeNumber(episode.episode);
        setCurrentEpisode(episode);

        // Update URL with new episode number
        const currentParams = new URLSearchParams(searchParams.toString());
        currentParams.set("ep", episode.episode.toString());
        router.replace(`/watch/${animeId}?${currentParams.toString()}`, {
          scroll: false,
        });

        // Note: saveToWatchHistory will be called automatically by useEffect when currentEpisode changes
      }
    },
    [episodes, animeId, router, searchParams]
  );

  const goToPreviousEpisode = useCallback(() => {
    if (episodeNumber > 1) {
      const prevEpisode = episodes.find(
        (ep) => ep.episode === episodeNumber - 1
      );
      if (prevEpisode) {
        handleEpisodeSelect(prevEpisode.id);
      }
    }
  }, [episodeNumber, episodes, handleEpisodeSelect]);

  const goToNextEpisode = useCallback(() => {
    const now = Date.now();
    // Guard against duplicate `ended`/iframe `complete` messages navigating twice.
    if (now - lastNextNavigationAtRef.current < 1500) return;

    const nextEpisode = episodes.find((ep) => ep.episode === episodeNumber + 1);
    if (nextEpisode) {
      lastNextNavigationAtRef.current = now;
      handleEpisodeSelect(nextEpisode.id);
    }
  }, [episodeNumber, episodes, handleEpisodeSelect]);

  const handleEpisodeEnd = useCallback(async () => {
    goToNextEpisode();
  }, [goToNextEpisode]);

  if (animeLoading) {
    return <Loader />;
  }

  if (animeError || episodeError) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto text-center py-20">
          <div className="text-destructive text-xl mb-4">
            {animeError || episodeError}
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to home
          </Link>
        </div>
      </div>
    );
  }

  if (!animeInfo) return null;

  const unreleased = isUnreleasedStatus(animeInfo.status);
  const episode = unreleased ? null : currentEpisode;
  if (!unreleased && !episode) return null;

  const animeTitle =
    animeInfo.title?.english || animeInfo.title?.romaji || "Unknown Anime";

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-9xl mx-auto mt-16 px-3 sm:px-4">
        {unreleased ? <UnreleasedHero anime={animeInfo} /> : null}
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_24rem] gap-6">
          {episode ? (
            <>
              <div className="relative min-w-0 rounded-lg w-full">
                <UnifiedPlayer
                  episodeId={episode.id}
                  anilistId={animeId}
                  banner={animeInfo.cover ?? undefined}
                  malId={animeInfo.malId ? String(animeInfo.malId) : undefined}
                  updateDownloadLink={setDownloadLink}
                  onEpisodeEnd={handleEpisodeEnd}
                  onPrevEpisode={goToPreviousEpisode}
                  onNextEpisode={goToNextEpisode}
                  animeTitle={animeTitle}
                  episodeNumber={episodeNumber.toString()}
                  serverName={serverName}
                  language={language}
                  hasNextEpisode={Boolean(nextEpisode)}
                  nextEpisodeNumber={nextEpisode?.episode}
                  onFallbackToIframe={() => setServerName("iframe")}
                />
              </div>

              <div className="relative min-w-0 min-h-0">
                <div className="bg-card border border-border rounded-lg xl:absolute xl:inset-0 xl:overflow-hidden">
                  <EpisodeList
                    animeId={animeId}
                    episodes={episodes}
                    selectedEpisodeId={episode.id}
                    onEpisodeSelect={handleEpisodeSelect}
                  />
                </div>
              </div>
            </>
          ) : null}

          <div className="min-w-0 space-y-4">
            {episode ? (
              <MediaSource
                serverName={serverName}
                setServerName={setServerName}
                language={language}
                setLanguage={setLanguage}
                episodeId={episodeNumber.toString()}
                episodeTitle={episode.title}
                episodeDescription={episode.description}
                aired={episode.aired}
                sub={episode.sub}
                dub={episode.dub}
                downloadUrl={downloadLink}
              />
            ) : null}
            <WatchAnimeData animeData={animeInfo} />
          </div>

          <div className="min-w-0">
            <AnimeDataList animeData={animeInfo} />
          </div>
        </div>
      </div>
    </div>
  );
}
