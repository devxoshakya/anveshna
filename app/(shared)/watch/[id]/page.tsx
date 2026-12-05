"use client";
import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { fetchAnimeDetail, fetchAnimeEpisodeList } from "@/hooks/useApi";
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

interface Episode {
  id: string;
  episode: number;
  number: number;
  session: string;
  title?: string;
  image?: string;
  description?: string;
  createdAt?: string;
  aired?: string;
  sub?: boolean;
  dub?: boolean;
  url?: string;
}

interface EpisodeDetails {
  number: number;
  title?: string | null;
  image?: string | null;
  aired?: string | null;
  description?: string | null;
  providers?: Record<
    string,
    { servers?: Record<string, number> | null } | null
  > | null;
}

const hasTrack = (
  providers: EpisodeDetails['providers'],
  type: 'sub' | 'dub',
) =>
  ['megaplay', 'anikoto'].some(
    (provider) => (providers?.[provider]?.servers?.[type] || 0) > 0,
  );

const isUnreleasedStatus = (status?: string | null) =>
  ['NOT_YET_RELEASED', 'UPCOMING'].includes((status || '').toUpperCase());

interface AnimeInfo {
  id: string;
  title: {
    english?: string;
    romaji?: string;
    userPreferred?: string;
  };
  episodes?: number;
  totalEpisodes?: number;
  image?: string;
  cover?: string;
  description?: string;
  status?: string;
  malId?: string;
  [key: string]: any;
}

export default function WatchPage({ params }: PageProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  // State management
  const [animeId, setAnimeId] = useState<string>("");
  const [episodeNumber, setEpisodeNumber] = useState<number>(1);
  const [animeInfo, setAnimeInfo] = useState<AnimeInfo | null>(null);
  const [episodeList, setEpisodeList] = useState<any[]>([]);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);
  const [animeLoading, setAnimeLoading] = useState(true);
  const [animeError, setAnimeError] = useState<string | null>(null);
  const [episodeError, setEpisodeError] = useState<string | null>(null);
  const [serverName, setServerName] = useState<string>("hls");
  const [language, setLanguage] = useState<string>("sub");
  const [downloadLink, setDownloadLink] = useState<string>("");
  const lastNextNavigationAtRef = useRef(0);

  // Use the megaplay episode list when available, otherwise fall back to placeholder episodes.
  const episodes = useMemo<Episode[]>(() => {
    if (!animeInfo || isUnreleasedStatus(animeInfo.status)) return [];

    const animeTitle =
      animeInfo.title?.english || animeInfo.title?.romaji || "Unknown Anime";

    const buildEpisode = ({
      number,
      title,
      image,
      aired,
      description,
      providers,
    }: EpisodeDetails): Episode => {
      const id = `${animeInfo.id ?? animeId}::ep=${number}`;

      return {
        id,
        episode: number,
        number,
        session: id,
        title: title || `Episode ${number}`,
        image: image || animeInfo.image || animeInfo.cover || "",
        description: description || `${animeTitle} episode ${number}`,
        createdAt: aired || "",
        aired: aired || "",
        sub: hasTrack(providers, 'sub'),
        dub: hasTrack(providers, 'dub'),
      };
    };

    if (episodeList.length > 0) {
      return episodeList.map((episode) =>
        buildEpisode({
          number: episode.number,
          title: episode.title,
          image: episode.thumbnail,
          aired: episode.aired,
          description: episode.description,
          providers: episode.providers,
        }),
      );
    }

    const totalEpisodes =
      Number(animeInfo.totalEpisodes || animeInfo.currentEpisode || animeInfo.episodes) || 0;

    return Array.from({ length: totalEpisodes }, (_, index) =>
      buildEpisode({ number: index + 1 }),
    );
  }, [animeInfo, animeId, episodeList]);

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
        const ep = epParam ? parseInt(epParam, 10) : 1;
        setEpisodeNumber(isNaN(ep) ? 1 : ep);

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

    async function fetchData() {
      setAnimeLoading(true);
      try {
        const animeData = await fetchAnimeDetail(animeId);
        setAnimeInfo(animeData);
        setAnimeError(null);
      } catch (err) {
        setAnimeError("Failed to load anime information. Please try again later.");
      } finally {
        setAnimeLoading(false);
      }
    }

    fetchData();
  }, [animeId]);

  useEffect(() => {
    if (!animeId) return;

    let cancelled = false;
    setEpisodeList([]);
    setEpisodeError(null);

    fetchAnimeEpisodeList(animeId)
      .then((list) => {
        if (!cancelled) {
          setEpisodeList(Array.isArray(list) ? list : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEpisodeList([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [animeId]);

  useEffect(() => {
    if (!episodes.length) {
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

    const episode = episodes.find((ep) => ep.episode === episodeNumber);
    if (episode) {
      setCurrentEpisode(episode);
      setEpisodeError(null);
      return;
    }

    const firstEpisode = episodes[0];
    setCurrentEpisode(firstEpisode);
    setEpisodeNumber(firstEpisode.episode);
  }, [episodeNumber, episodes, animeLoading, animeInfo]);

  useEffect(() => {
    if (!animeId || episodes.length === 0) return;

    const matchedEpisode = episodes.find((ep) => ep.episode === episodeNumber);
    if (matchedEpisode) {
      setEpisodeError(null);
      return;
    }

    const firstEpisode = episodes[0];
    setEpisodeNumber(firstEpisode.episode);

    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set("ep", firstEpisode.episode.toString());
    router.replace(`/watch/${animeId}?${currentParams.toString()}`, {
      scroll: false,
    });
  }, [animeId, episodeNumber, episodes, router, searchParams]);

  // Save to watch history - separate function
  const saveToWatchHistory = useCallback((episode: Episode) => {
    if (!animeInfo || !episode) return;
    
    try {
      const watchHistory = JSON.parse(
        localStorage.getItem("watch-history") || "{}"
      );
      watchHistory[animeId] = {
        episodeNumber: episode.episode,
        episodeId: episode.id,
        timestamp: Date.now(),
        animeTitle: animeInfo?.title?.english || animeInfo?.title?.romaji,
        animeImage: animeInfo?.image || animeInfo?.cover,
        episodeImage: episode.image,
        cover: animeInfo?.cover,
      };
      localStorage.setItem("watch-history", JSON.stringify(watchHistory));
    } catch (error) {
      // Silent error handling
    }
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
                  banner={animeInfo.cover}
                  malId={animeInfo.malId}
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
