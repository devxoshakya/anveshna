import { useEffect, useMemo, useRef, useState } from "react";
import "./PlayerStyles.css";
import {
  isHLSProvider,
  MediaPlayer,
  MediaProvider,
  Poster,
  Track,
  type MediaProviderAdapter,
  type MediaProviderChangeEvent,
  type MediaPlayerInstance,
  type PlayerSrc,
  useMediaState,
} from "@vidstack/react";
import styled from "styled-components";
import {
  fetchAnimeStreams,
  type AnimeStreamSource,
  type AnimeStreamSubtitle,
} from "@/hooks/useApi";
import { NextEpisodeOverlay } from "./NextEpisodeOverlay";
import {
  DefaultAudioLayout,
  defaultLayoutIcons,
  DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";
import { TbPlayerTrackPrev, TbPlayerTrackNext } from "react-icons/tb";
import { FaCheck } from "react-icons/fa6";
import { RiCheckboxBlankFill } from "react-icons/ri";
import { CustomLoader } from "./Loader";

const Button = styled.button<{ $autoskip?: boolean }>`
  padding: 0.25rem;
  font-size: 0.8rem;
  border: none;
  margin-right: 0.25rem;
  border-radius: var(--global-border-radius);
  cursor: pointer;
  background-color: var(--global-div);
  color: var(--global-text);
  svg {
    margin-bottom: -0.1rem;
    color: grey;
  }
  @media (max-width: 500px) {
    font-size: 0.7rem;
  }

  &.active {
    background-color: var(--primary-accent);
  }
  ${({ $autoskip }) =>
    $autoskip &&
    `
    color: #d69e00; 
    svg {
      color: #d69e00; 
    }
  `}
`;

type PlayerProps = {
  episodeId: string;
  anilistId?: string;
  banner?: string;
  malId?: string;
  episodeNumber?: string;
  updateDownloadLink: (link: string) => void;
  onEpisodeEnd: () => Promise<void>;
  onPrevEpisode: () => void;
  onNextEpisode: () => void;
  animeTitle?: string;
  serverName?: string;
  language?: string;
  hasNextEpisode?: boolean;
  nextEpisodeNumber?: number;
  onFallbackToIframe?: () => void;
};

type StreamingSource = {
  url: string;
  quality: string;
};

type SkipTime = {
  interval: {
    startTime: number;
    endTime: number;
  };
  skipType: string;
};

export function Player({
  episodeId,
  anilistId,
  banner,
  updateDownloadLink,
  onEpisodeEnd,
  onPrevEpisode,
  onNextEpisode,
  episodeNumber,
  animeTitle,
  language = "sub",
  hasNextEpisode = false,
  nextEpisodeNumber,
  onFallbackToIframe,
}: PlayerProps) {
  const player = useRef<MediaPlayerInstance>(null);
   const waiting = useMediaState('waiting',player);
  const canPlay = useMediaState('canPlay',player);
  const seeking = useMediaState('seeking',player);
  const [src, setSrc] = useState<string>("");
  const [subtitles, setSubtitles] = useState<any>([]);
  const [sources, setSources] = useState<AnimeStreamSource[]>([]);
  const [sourceIndex, setSourceIndex] = useState<number>(0);
  const [vttUrl, setVttUrl] = useState<string>("");
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [skipTimes, setSkipTimes] = useState<SkipTime[]>([]);
  const [totalDuration, setTotalDuration] = useState<number>(0);
  const [vttGenerated, setVttGenerated] = useState<boolean>(false);
  const animeVideoTitle = animeTitle;

  // The proxy URL does not end in `.m3u8`, so the type must be explicit. Memoizing
  // keeps the source object stable; otherwise Vidstack reloads HLS on every render.
  const playerSrc = useMemo<PlayerSrc>(
    () => (src ? { src, type: "application/x-mpegurl" } : ""),
    [src],
  );
  const [autoPlay, setAutoPlay] = useState<boolean>(true);
  const [autoNext, setAutoNext] = useState<boolean>(true);
  const [autoSkip, setAutoSkip] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(true);
  const [showNext, setShowNext] = useState<boolean>(false);
  const [nextCountdown, setNextCountdown] = useState<number | null>(null);
  const nextPromptedRef = useRef(false);
  const nextCancelledRef = useRef(false);

  const resolveMediaUrl = (value: any) =>
    typeof value === "string" ? value : value?.url || value?.file || "";

  const resolveSourceUrl = (source: AnimeStreamSource) =>
    source?.hlsProxyUrl ||
    source?.m3u8 ||
    resolveMediaUrl(source?.mp4ProxyUrl) ||
    resolveMediaUrl(source?.mp4) ||
    "";

  const resolveSourceSubtitles = (source: AnimeStreamSource) =>
    (source?.subtitles || [])
      .filter((track: AnimeStreamSubtitle) => {
        const url = track?.proxyUrl || track?.url || "";
        if (!url) return false;
        // Megaplay exposes preview thumbnails as a VTT entry; it is not a subtitle.
        return !/thumbnails?/i.test(url);
      })
      .map((track: AnimeStreamSubtitle) => ({
        ...track,
        file: track.proxyUrl || track.url,
        url: track.proxyUrl || track.url,
        label: track.label || track.lang,
      }));

  useEffect(() => {
    try {
      const savedTimes = JSON.parse(
        localStorage.getItem("all_episode_times") || "{}",
      );
      setCurrentTime(savedTimes?.[episodeId]?.currentTime || 0);
    } catch {
      setCurrentTime(0);
    }

    // Reset VTT generation flag for new episode
    setVttGenerated(false);
    setShowNext(false);
    setNextCountdown(null);
    nextPromptedRef.current = false;
    nextCancelledRef.current = false;

    // Main fetch - handles sources, subtitles, AND intro/outro data
    fetchAndSetAnimeSource();
    
    return () => {
      if (vttUrl) URL.revokeObjectURL(vttUrl);
    };
  }, [episodeId, anilistId, episodeNumber, language]);

  useEffect(() => {
    if (autoPlay && canPlay && player.current) {
      player.current.play().catch(() => {
        // Autoplay can still be blocked by the browser.
      });
    }
  }, [autoPlay, canPlay, src]);

  useEffect(() => {
    if (player.current && currentTime && canPlay) {
      player.current.currentTime = currentTime;
    }
  }, [currentTime, canPlay]);

  function onProviderChange(
    provider: MediaProviderAdapter | null,
    _nativeEvent: MediaProviderChangeEvent
  ) {
    if (isHLSProvider(provider)) {
      provider.config = {};
    }
  }

  // Also modify onLoadedMetadata to regenerate VTT with correct duration
  function onLoadedMetadata() {
    if (player.current) {
      const duration = player.current.duration;
      setTotalDuration(duration);

      if (currentTime > 0) {
        player.current.currentTime = currentTime;
      }
      
      // Regenerate VTT with correct duration if we have skip times but VTT was generated with estimated duration
      if (skipTimes.length > 0 && vttUrl) {
        const vttContent = generateWebVTTFromSkipTimes(
          skipTimes,
          duration
        );
        const blob = new Blob([vttContent], { type: "text/vtt" });
        
        // Revoke old URL and create new one
        URL.revokeObjectURL(vttUrl);
        const newVttBlobUrl = URL.createObjectURL(blob);
        setVttUrl(newVttBlobUrl);
      }
    }
  }

  function onTimeUpdate() {
    if (player.current) {
      const currentTime = player.current.currentTime;
      const duration = player.current.duration || 1;
      const playbackPercentage = (currentTime / duration) * 100;
      const playbackInfo = {
        currentTime,
        playbackPercentage,
      };
      const allPlaybackInfo = JSON.parse(
        localStorage.getItem("all_episode_times") || "{}"
      );
      allPlaybackInfo[episodeId] = playbackInfo;
      localStorage.setItem(
        "all_episode_times",
        JSON.stringify(allPlaybackInfo)
      );

      if (autoSkip && skipTimes.length) {
        const skipInterval = skipTimes.find(
          ({ interval }) =>
            currentTime >= interval.startTime && currentTime < interval.endTime
        );
        if (skipInterval) {
          player.current.currentTime = skipInterval.interval.endTime;
        }
      }

      if (
        hasNextEpisode &&
        duration > 0 &&
        currentTime > 0 &&
        !nextPromptedRef.current &&
        duration - currentTime <= 20
      ) {
        nextPromptedRef.current = true;
        setShowNext(true);
        if (autoNext) setNextCountdown(10);
      }
    }
  }

  function generateWebVTTFromSkipTimes(
    skipTimes: SkipTime[],
    totalDuration: number
  ): string {
    let vttString = "WEBVTT\n\n";
    let previousEndTime = 0;

    const sortedSkipTimes = skipTimes.sort(
      (a, b) => a.interval.startTime - b.interval.startTime
    );

    sortedSkipTimes.forEach((skipTime, index) => {
      const { startTime, endTime } = skipTime.interval;
      const skipType =
        skipTime.skipType.toUpperCase() === "OP" ? "Opening" : "Outro";

      // Insert default title chapter before this skip time if there's a gap
      if (previousEndTime < startTime) {
        vttString += `${formatTime(previousEndTime)} --> ${formatTime(
          startTime
        )}\n`;
        vttString += `${animeVideoTitle} - Episode ${episodeNumber}\n\n`;
      }

      // Insert this skip time
      vttString += `${formatTime(startTime)} --> ${formatTime(endTime)}\n`;
      vttString += `${skipType}\n\n`;
      previousEndTime = endTime;

      // Insert default title chapter after the last skip time
      if (index === sortedSkipTimes.length - 1 && endTime < totalDuration) {
        vttString += `${formatTime(endTime)} --> ${formatTime(
          totalDuration
        )}\n`;
        vttString += `${animeVideoTitle} - Episode ${episodeNumber}\n\n`;
      }
    });

    return vttString;
  }

  // Add this helper function to convert intro/outro to SkipTime format
  function convertIntroOutroToSkipTimes(introData?: {start: number, end: number}, outroData?: {start: number, end: number}): SkipTime[] {
    const skipTimes: SkipTime[] = [];
    
    if (introData) {
      skipTimes.push({
        interval: {
          startTime: introData.start,
          endTime: introData.end
        },
        skipType: "op"
      });
    }
    
    if (outroData) {
      skipTimes.push({
        interval: {
          startTime: outroData.start,
          endTime: outroData.end
        },
        skipType: "ed"
      });
    }
    
    return skipTimes;
  }

  interface Track {
  file: string;
  label?: string; // Optional because not all entries have it
  kind: "captions" | "thumbnails" | string; // Can extend with other types if needed
  default?: boolean; // Optional because not all entries have it
}

  const applySource = (source: AnimeStreamSource) => {
    const url = resolveSourceUrl(source);
    if (!url) return false;

    setSrc(url);
    setSubtitles(resolveSourceSubtitles(source));
    updateDownloadLink(url);
    return true;
  };

  const handleSourceError = () => {
    // Ignore errors fired while the player is still waiting for a source.
    if (!src) return;

    const nextIndex = sourceIndex + 1;
    if (nextIndex < sources.length) {
      setSourceIndex(nextIndex);
      applySource(sources[nextIndex]);
      return;
    }

    onFallbackToIframe?.();
  };

  // Fetch megaplay first, then anikoto as a fallback, then the iframe as the last resort.
  async function fetchAndSetAnimeSource() {
    setShowLoader(true);
    setSrc("");
    setSubtitles([]);
    setSources([]);
    setSourceIndex(0);
    setSkipTimes([]);
    setVttUrl("");

    if (!anilistId || !episodeNumber) {
      onFallbackToIframe?.();
      return;
    }

    const episode = Number(episodeNumber);
    if (!Number.isFinite(episode) || episode <= 0) {
      onFallbackToIframe?.();
      return;
    }

    try {
      const results = await Promise.allSettled([
        fetchAnimeStreams(anilistId, episode, {
          provider: "megaplay",
          type: language,
        }),
        fetchAnimeStreams(anilistId, episode, {
          provider: "anikoto",
          type: language,
        }),
      ]);

      const playable: AnimeStreamSource[] = [];
      let intro: { start: number; end: number } | undefined;
      let outro: { start: number; end: number } | undefined;

      for (const result of results) {
        if (result.status !== "fulfilled") continue;

        const data = result.value;
        const list = Array.isArray(data?.sources) ? data.sources : [];
        for (const source of list) {
          if (resolveSourceUrl(source)) playable.push(source);
        }

        if (!intro && data?.intro) intro = data.intro;
        if (!outro && data?.outro) outro = data.outro;
      }

      if (!playable.length) {
        onFallbackToIframe?.();
        return;
      }

      setSources(playable);
      setSourceIndex(0);
      applySource(playable[0]);

      if (intro || outro) {
        const convertedSkipTimes = convertIntroOutroToSkipTimes(intro, outro);
        setSkipTimes(convertedSkipTimes);

        if (convertedSkipTimes.length > 0) {
          const estimatedDuration = totalDuration || 1440;
          const vttContent = generateWebVTTFromSkipTimes(
            convertedSkipTimes,
            estimatedDuration,
          );
          const blob = new Blob([vttContent], { type: "text/vtt" });
          const vttBlobUrl = URL.createObjectURL(blob);
          setVttUrl(vttBlobUrl);
          setVttGenerated(true);
        }
      }
    } catch {
      onFallbackToIframe?.();
    }
  }

  function formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }

  function getEpisodeNumber(id: string): string {
    const parts = id.split("-");
    return parts[parts.length - 1];
  }

  const toggleAutoPlay = () => setAutoPlay(!autoPlay);
  const toggleAutoNext = () => setAutoNext(!autoNext);
  const toggleAutoSkip = () => setAutoSkip(!autoSkip);

  const handlePlayNext = () => {
    setShowNext(false);
    setNextCountdown(null);
    onNextEpisode();
  };

  const handleCancelNext = () => {
    nextCancelledRef.current = true;
    nextPromptedRef.current = true;
    setShowNext(false);
    setNextCountdown(null);
  };

  useEffect(() => {
    if (!showNext || nextCountdown === null) return;

    if (nextCountdown <= 0) {
      setShowNext(false);
      setNextCountdown(null);
      if (autoNext && !nextCancelledRef.current) onNextEpisode();
      return;
    }

    const timer = setTimeout(() => setNextCountdown(nextCountdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [showNext, nextCountdown, autoNext, onNextEpisode]);

  const handlePlaybackEnded = async () => {
    if (!autoNext || nextCancelledRef.current) return;

    try {
      player.current?.pause();

      await new Promise((resolve) => setTimeout(resolve, 200)); // Delay for transition
      await onEpisodeEnd();
    } catch (error) {
      // Silent error handling
    }
  };

  useEffect(() => {
    if(canPlay) {
      // If the player is ready to play, we can set the current time
      setShowLoader(false);
    }else if (seeking || waiting) {
      setShowLoader(true);
    } else {
      // If the player is not ready, we show the loader
      setShowLoader(true);
    }
  },[canPlay, seeking, waiting]);

  return (
    <>
       <div style={{ animation: "popIn 0.25s ease-in-out" }} className="relative">
        <MediaPlayer
          className="player"
          title={`${animeVideoTitle} - Episode ${episodeNumber}`}
          src={playerSrc}
          autoPlay={autoPlay}
          crossOrigin
          playsInline
          onLoadedMetadata={onLoadedMetadata}
          onProviderChange={onProviderChange}
          onTimeUpdate={onTimeUpdate}
          onError={handleSourceError}
          ref={player}
          aspectRatio="16/9"
          load="eager"
          posterLoad="eager"
          streamType="on-demand"
          storage="storage-key"
          keyTarget="player"
          onEnded={handlePlaybackEnded}
        >
          <MediaProvider>
            <Poster className="vds-poster" src={banner} alt="" />
            {vttUrl && (
              <Track
                kind="chapters"
                src={vttUrl}
                default
                label="Skip Times"
              />
            )}

            {subtitles &&
              subtitles.map((subtitle: any, index: number) => (
                <Track
                  key={String(index)}
                  kind="subtitles"
                  type="vtt"
                  src={subtitle.file || subtitle.url}
                  label={subtitle.label || subtitle.lang}
                  {...(subtitle.default || subtitle.lang === "English" ? { default: true } : {})}
                />
              ))}
          </MediaProvider>
          
          {/* Custom Loading Overlay */}
          {showLoader && <CustomLoader />}
          
          <DefaultAudioLayout icons={defaultLayoutIcons} />
          <DefaultVideoLayout icons={defaultLayoutIcons} />
        </MediaPlayer>

        <NextEpisodeOverlay
          show={showNext}
          countdown={nextCountdown}
          nextEpisodeNumber={nextEpisodeNumber}
          onPlayNext={handlePlayNext}
          onCancel={handleCancelNext}
        />
      </div>
      
      <div
        id="player-menu"
        className="flex items-center md:gap-2 px-1 md:px-2 overflow-x-auto rounded bg-accent no-scrollbar"
      >
        <Button onClick={toggleAutoPlay} className="flex gap-1">
          {autoPlay ? (
            <FaCheck className="mt-[2px]" />
          ) : (
            <RiCheckboxBlankFill className="mt-[2px]" />
          )}{" "}
          Autoplay
        </Button>
        <Button $autoskip onClick={toggleAutoSkip} className="flex gap-1">
          {autoSkip ? (
            <FaCheck className="mt-[2px]" />
          ) : (
            <RiCheckboxBlankFill className="mt-[2px]" />
          )}{" "}
          Auto Skip
        </Button>
        <Button className="flex gap-1" onClick={onPrevEpisode}>
          <TbPlayerTrackPrev className="mt-[2px]" /> Prev
        </Button>
        <Button onClick={onNextEpisode} className="flex gap-1">
          <TbPlayerTrackNext className="mt-[2px]" /> Next
        </Button>
        <Button onClick={toggleAutoNext} className="flex gap-1">
          {autoNext ? (
            <FaCheck className="mt-[2px]" />
          ) : (
            <RiCheckboxBlankFill className="mt-[2px]" />
          )}{" "}
          Auto Next
        </Button>
      </div>
    </>
  );
}
