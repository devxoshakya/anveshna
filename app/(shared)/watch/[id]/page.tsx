"use client";

import Loader from "@/app/loading";
import { AnimeDataList } from "@/components/watch/AnimeDataList";
import { EpisodeList } from "@/components/watch/EpisodeList";
import { UnreleasedHero } from "@/components/watch/UnreleasedHero";
import { MediaSource } from "@/components/watch/video/MediaSource";
import { UnifiedPlayer } from "@/components/watch/video/UnifiedPlayer";
import { WatchAnimeData } from "@/components/watch/WatchAnimeData";
import { useWatchAnime } from "@/hooks/useWatchAnime";
import { useWatchRoute } from "@/hooks/useWatchRoute";
import { useWatchSession } from "@/hooks/useWatchSession";
import { usePlayerPreferencesStore } from "@/lib/stores/player-preferences";
import { useUiStore } from "@/lib/stores/ui";
import { isUnreleasedStatus } from "@/lib/watch/session";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function WatchPage({ params }: PageProps) {
  const { animeId, routeError } = useWatchRoute(params);
  const { animeInfo, episodeList, animeLoading, animeError } =
    useWatchAnime(animeId);
  const {
    episodes,
    episodeNumber,
    currentEpisode,
    episodeError,
    nextEpisode,
    handleEpisodeSelect,
    goToPreviousEpisode,
    goToNextEpisode,
  } = useWatchSession({ animeId, animeInfo, episodeList, animeLoading });

  const [serverOverride, setServerNameOverride] = useState<string | null>(null);
  const preferredProvider = usePlayerPreferencesStore(
    (state) => state.preferredProvider,
  );
  const setPreferredProvider = usePlayerPreferencesStore(
    (state) => state.setPreferredProvider,
  );
  const language = usePlayerPreferencesStore(
    (state) => state.preferredLanguage,
  );
  const setLanguage = usePlayerPreferencesStore(
    (state) => state.setPreferredLanguage,
  );
  const theaterMode = useUiStore((state) => state.theaterMode);
  const playerPanelOpen = useUiStore((state) => state.playerPanelOpen);
  const serverName = serverOverride ?? preferredProvider;
  const setServerName = useCallback(
    (value: string) => {
      setServerNameOverride(null);
      setPreferredProvider(value);
    },
    [setPreferredProvider],
  );
  const [downloadLink, setDownloadLink] = useState("");

  useEffect(() => {
    setDownloadLink("");
  }, [currentEpisode?.id]);

  const handleEpisodeEnd = useCallback(async () => {
    goToNextEpisode();
  }, [goToNextEpisode]);

  if (routeError || animeError || episodeError) {
    return (
      <div className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto text-center py-20">
          <div className="text-destructive text-xl mb-4">
            {routeError || animeError || episodeError}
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

  if (animeLoading) return <Loader />;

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
        <div
          className={
            theaterMode
              ? "grid grid-cols-1 gap-6"
              : "grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_24rem] gap-6"
          }
        >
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
                  onFallbackToIframe={() => setServerNameOverride("iframe")}
                />
              </div>

              {playerPanelOpen ? (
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
              ) : null}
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
