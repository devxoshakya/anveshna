import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./PlayerStyles.css";
import {
    isHLSProvider,
    MEDIA_KEY_SHORTCUTS,
    MediaPlayer,
    MediaProvider,
    Poster,
    SeekButton,
    Track,
    type MediaKeyShortcuts,
    type MediaProviderAdapter,
    type MediaProviderChangeEvent,
    type MediaPlayerInstance,
    type PlayerSrc,
    useMediaPlayer,
    useMediaState,
} from "@vidstack/react";
import styled, { keyframes } from "styled-components";
import type {
    AnimeStreamSource,
} from "@/lib/api";
import { useStreamSources } from "@/hooks/useStreamSources";
import { usePlayerPreferencesStore } from "@/lib/stores/player-preferences";
import {
    readPlaybackTimes,
    savePlaybackTime,
} from "@/lib/watch-history";
import {
    isThumbnailTrack,
    resolveSourceSubtitles,
    resolveSourceUrl,
} from "@/lib/player/sources";
import { NextEpisodeButton } from "./NextEpisodeButton";
import { PlayerMenu } from "./PlayerMenu";
import {
    generateSkipTimesVtt,
    toSkipTimes,
    type SkipTime,
} from "@/lib/skipTimes";
import {
    DefaultAudioLayout,
    defaultLayoutIcons,
    DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";
import {
    TbCamera,
    TbRewindBackward10,
    TbRewindForward10,
} from "react-icons/tb";
import {
    FaBackwardFast,
    FaForwardFast,
    FaPause,
    FaPlay,
} from "react-icons/fa6";
import { CustomLoader } from "./Loader";

const PLAYER_KEY_SHORTCUTS: MediaKeyShortcuts = {
    ...MEDIA_KEY_SHORTCUTS,
    // J/K/L are handled globally so they work without the player being focused.
    togglePaused: "Space",
    seekBackward: "ArrowLeft",
    seekForward: "ArrowRight",
};

function rewriteThumbnailVtt(vtt: string, proxyUrl: string) {
    const proxy = new URL(proxyUrl);
    const proxied = proxy.searchParams.has("url");
    const sourceUrl = proxy.searchParams.get("url") || proxyUrl;
    const referer = proxy.searchParams.get("ref") || "";
    const imageProxy = new URL(proxyUrl);
    imageProxy.pathname = imageProxy.pathname.replace(/\/subtitle$/, "/video");
    imageProxy.search = "";

    return vtt
        .split("\n")
        .map((line) => {
            const value = line.trim();
            if (
                !value ||
                value === "WEBVTT" ||
                value.startsWith("NOTE") ||
                value.includes("-->")
            ) {
                return line;
            }

            const [src, fragment] = value.split("#", 2);
            if (
                !/\.(webp|jpe?g|png)(\?|$)/i.test(src) &&
                !fragment?.startsWith("xywh=")
            ) {
                return line;
            }

            const absolute = new URL(src, sourceUrl).toString();
            if (!proxied) return `${absolute}${fragment ? `#${fragment}` : ""}`;

            imageProxy.searchParams.set("url", absolute);
            if (referer) imageProxy.searchParams.set("ref", referer);
            return `${imageProxy.toString()}${fragment ? `#${fragment}` : ""}`;
        })
        .join("\n");
}

type PlayerFeedbackVariant = "back" | "forward" | "play" | "pause";

const playerFeedbackPulse = keyframes`
  0% {
    opacity: 0;
    transform: scale(0.6);
  }
  35% {
    opacity: 1;
    transform: scale(1);
  }
  60% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0;
    transform: scale(0.6);
  }
`;

const PlayerFeedbackAnchor = styled.div<{
    $position: "left" | "center" | "right";
}>`
    position: absolute;
    top: 50%;
    left: ${({ $position }) =>
        $position === "left" ? "25%" : $position === "right" ? "75%" : "50%"};
    z-index: 35;
    transform: translate(-50%, -50%);
    pointer-events: none;
`;

const PlayerFeedbackCircle = styled.div<{ $variant: PlayerFeedbackVariant }>`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: 6.75rem;
    height: 6.75rem;
    opacity: 0%;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.55);
    -webkit-backdrop-filter: blur(12px);
    backdrop-filter: blur(12px);
    color: #fff;
    backface-visibility: hidden;
    will-change: transform, opacity;
    animation: ${playerFeedbackPulse} 0.9s ease-in-out both;

    svg {
        flex-shrink: 0;
        width: 1.9rem;
        height: 1.9rem;
        color: #fff;
        fill: currentColor;
    }

    span {
        font-size: 1.35rem;
        font-weight: 800;
        line-height: 1;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
        color: #fff;
    }

    @media (max-width: 640px) {
        width: 5.25rem;
        height: 5.25rem;
        gap: 0.35rem;

        svg {
            width: 1.5rem;
            height: 1.5rem;
        }

        span {
            font-size: 1.05rem;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

function PlayerFeedback({
    variant,
    seconds,
}: {
    variant: PlayerFeedbackVariant;
    seconds?: number;
}) {
    const isSeek = variant === "back" || variant === "forward";
    const position =
        variant === "back"
            ? "left"
            : variant === "forward"
              ? "right"
              : "center";

    return (
        <PlayerFeedbackAnchor $position={position}>
            <PlayerFeedbackCircle $variant={variant} data-feedback={variant}>
                {variant === "back" && <FaBackwardFast />}
                {variant === "forward" && <FaForwardFast />}
                {variant === "play" && <FaPlay />}
                {variant === "pause" && <FaPause />}
                {isSeek && (
                    <span>
                        {variant === "back" ? "-" : "+"}
                        {seconds ?? 10}
                    </span>
                )}
            </PlayerFeedbackCircle>
        </PlayerFeedbackAnchor>
    );
}

function PlayerRightControls({
    fileName,
    onSeekFeedback,
}: {
    fileName: string;
    onSeekFeedback: (direction: "back" | "forward") => void;
}) {
    return (
        <span className="flex items-center">
            <SeekButton
                seconds={-10}
                className="vds-seek-button vds-button"
                aria-label="Seek backward 10 seconds"
                title="Back 10 seconds"
                onClick={() => onSeekFeedback("back")}
            >
                <TbRewindBackward10 className="vds-icon" />
            </SeekButton>
            <SeekButton
                seconds={10}
                className="vds-seek-button vds-button"
                aria-label="Seek forward 10 seconds"
                title="Forward 10 seconds"
                onClick={() => onSeekFeedback("forward")}
            >
                <TbRewindForward10 className="vds-icon" />
            </SeekButton>
            <ScreenshotButton fileName={fileName} />
        </span>
    );
}

function ScreenshotButton({ fileName }: { fileName: string }) {
    const player = useMediaPlayer();

    const handleScreenshot = () => {
        const video = player?.el?.querySelector("video");
        if (!(video instanceof HTMLVideoElement) || !video.videoWidth) return;

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext("2d");
        if (!context) return;

        try {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
        } catch {
            // The canvas is tainted when the stream is served without CORS headers.
            return;
        }

        const safeName =
            fileName
                .replace(/[^a-z0-9-_]+/gi, "-")
                .replace(/-+/g, "-")
                .replace(/^-|-$/g, "") || "anveshna";

        canvas.toBlob((blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${safeName}.png`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        }, "image/png");
    };

    return (
        <button
            type="button"
            className="vds-button"
            onClick={handleScreenshot}
            aria-label="Save screenshot"
            title="Screenshot"
        >
            <TbCamera className="vds-icon" />
        </button>
    );
}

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
    const waiting = useMediaState("waiting", player);
    const canPlay = useMediaState("canPlay", player);
    const seeking = useMediaState("seeking", player);
    const controlsVisible = useMediaState("controlsVisible", player);
    const [src, setSrc] = useState<string>("");
    const [subtitles, setSubtitles] = useState<any>([]);
    const [thumbnailProxyUrl, setThumbnailProxyUrl] = useState<string>("");
    const [thumbnailVttUrl, setThumbnailVttUrl] = useState<string>("");
    const [sources, setSources] = useState<AnimeStreamSource[]>([]);
    const [sourceIndex, setSourceIndex] = useState<number>(0);
    const [vttUrl, setVttUrl] = useState<string>("");
    const [currentTime, setCurrentTime] = useState<number>(0);
    const [skipTimes, setSkipTimes] = useState<SkipTime[]>([]);
    const [totalDuration, setTotalDuration] = useState<number>(0);
    const animeVideoTitle = animeTitle;
    const skipLabel = `${animeVideoTitle} - Episode ${episodeNumber}`;
    const episodeValue = Number(episodeNumber);
    const streamEnabled =
        Boolean(anilistId) &&
        Number.isFinite(episodeValue) &&
        episodeValue > 0;
    const {
        sources: playableSources,
        intro,
        outro,
        fetched: streamsFetched,
    } = useStreamSources({
        animeId: anilistId ?? "",
        episode: episodeValue,
        language,
        enabled: streamEnabled,
    });
    const fallbackRef = useRef(onFallbackToIframe);
    fallbackRef.current = onFallbackToIframe;

    // The proxy URL does not end in `.m3u8`, so the type must be explicit. Memoizing
    // keeps the source object stable; otherwise Vidstack reloads HLS on every render.
    const playerSrc = useMemo<PlayerSrc>(
        () => (src ? { src, type: "application/x-mpegurl" } : ""),
        [src],
    );
    const autoPlay = usePlayerPreferencesStore((state) => state.autoplay);
    const autoNext = usePlayerPreferencesStore((state) => state.autoNext);
    const autoSkip = usePlayerPreferencesStore((state) => state.autoSkip);
    const setAutoPlay = usePlayerPreferencesStore(
        (state) => state.setAutoplay,
    );
    const setAutoNext = usePlayerPreferencesStore(
        (state) => state.setAutoNext,
    );
    const setAutoSkip = usePlayerPreferencesStore(
        (state) => state.setAutoSkip,
    );
    const volume = usePlayerPreferencesStore((state) => state.volume);
    const muted = usePlayerPreferencesStore((state) => state.muted);
    const setVolume = usePlayerPreferencesStore((state) => state.setVolume);
    const [showLoader, setShowLoader] = useState<boolean>(true);
    const [showNextButton, setShowNextButton] = useState<boolean>(false);
    const showNextButtonRef = useRef(false);
    const nextNavigationRef = useRef(false);
    const lastPlaybackWriteRef = useRef(0);
    const [playerFeedback, setPlayerFeedback] = useState<{
        variant: PlayerFeedbackVariant;
        seconds?: number;
        id: number;
    } | null>(null);
    const playerFeedbackIdRef = useRef(0);
    const playerFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
        null,
    );

    const showPlayerFeedback = useCallback(
        (variant: PlayerFeedbackVariant, seconds?: number) => {
            playerFeedbackIdRef.current += 1;
            setPlayerFeedback({
                variant,
                seconds,
                id: playerFeedbackIdRef.current,
            });

            if (playerFeedbackTimerRef.current) {
                clearTimeout(playerFeedbackTimerRef.current);
            }
            playerFeedbackTimerRef.current = setTimeout(() => {
                setPlayerFeedback(null);
                playerFeedbackTimerRef.current = null;
            }, 850);
        },
        [],
    );

    useEffect(() => {
        setCurrentTime(readPlaybackTimes()[episodeId]?.currentTime || 0);

        // Reset the player state for the new episode
        setShowNextButton(false);
        showNextButtonRef.current = false;
        nextNavigationRef.current = false;
        setShowLoader(true);
        setSrc("");
        setSubtitles([]);
        setThumbnailProxyUrl("");
        setSources([]);
        setSourceIndex(0);
        setSkipTimes([]);
        setVttUrl("");

        if (!streamEnabled) fallbackRef.current?.();
    }, [episodeId, anilistId, episodeNumber, language, streamEnabled]);

    useEffect(() => {
        return () => {
            if (vttUrl) URL.revokeObjectURL(vttUrl);
        };
    }, [vttUrl]);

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

    useEffect(() => {
        return () => {
            if (playerFeedbackTimerRef.current) {
                clearTimeout(playerFeedbackTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (!thumbnailProxyUrl) {
            setThumbnailVttUrl("");
            return;
        }

        let cancelled = false;
        let objectUrl = "";

        fetch(thumbnailProxyUrl)
            .then((response) => {
                if (!response.ok) throw new Error("Failed to load thumbnails");
                return response.text();
            })
            .then((vtt) => {
                if (cancelled) return;
                objectUrl = URL.createObjectURL(
                    new Blob([rewriteThumbnailVtt(vtt, thumbnailProxyUrl)], {
                        type: "text/vtt",
                    }),
                );
                setThumbnailVttUrl(objectUrl);
            })
            .catch(() => {
                if (!cancelled) setThumbnailVttUrl("");
            });

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [thumbnailProxyUrl]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.metaKey || event.ctrlKey || event.altKey) {
                return;
            }

            const target = event.target as HTMLElement | null;
            if (
                target?.closest(
                    "input, textarea, select, [contenteditable='true'], [role='textbox']",
                )
            ) {
                return;
            }

            const key = event.key.toLowerCase();
            const isArrow = key === "arrowleft" || key === "arrowright";
            if (event.defaultPrevented && !isArrow) return;
            if (!isArrow && key !== "j" && key !== "k" && key !== "l") return;

            const media = player.current;
            if (!media) return;

            event.preventDefault();

            if (isArrow) {
                // Arrow keys seek by 5s; stop here so Vidstack's own handler does not seek twice.
                event.stopPropagation();
                const delta = key === "arrowleft" ? -5 : 5;
                showPlayerFeedback(key === "arrowleft" ? "back" : "forward", 5);

                const duration = Number.isFinite(media.duration)
                    ? media.duration
                    : 0;
                media.currentTime = Math.max(
                    0,
                    Math.min(duration || Infinity, media.currentTime + delta),
                );
                return;
            }

            if (key === "k") {
                if (media.paused) {
                    showPlayerFeedback("play");
                    void media.play().catch(() => {});
                } else {
                    showPlayerFeedback("pause");
                    void media.pause().catch(() => {});
                }
                return;
            }

            const delta = key === "j" ? -10 : 10;
            showPlayerFeedback(key === "j" ? "back" : "forward", 10);

            const duration = Number.isFinite(media.duration)
                ? media.duration
                : 0;
            media.currentTime = Math.max(
                0,
                Math.min(duration || Infinity, media.currentTime + delta),
            );
        };

        window.addEventListener("keydown", handleKeyDown, true);
        return () => window.removeEventListener("keydown", handleKeyDown, true);
    }, [showPlayerFeedback]);

    function onProviderChange(
        provider: MediaProviderAdapter | null,
        _nativeEvent: MediaProviderChangeEvent,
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
                const vttContent = generateSkipTimesVtt(
                    skipTimes,
                    duration,
                    skipLabel,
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
            if (Date.now() - lastPlaybackWriteRef.current > 5000) {
                lastPlaybackWriteRef.current = Date.now();
                savePlaybackTime(episodeId, playbackInfo);
            }

            if (autoSkip && skipTimes.length) {
                const skipInterval = skipTimes.find(
                    ({ interval }) =>
                        currentTime >= interval.startTime &&
                        currentTime < interval.endTime,
                );
                if (skipInterval) {
                    player.current.currentTime = skipInterval.interval.endTime;
                }
            }

            const shouldShowNext =
                hasNextEpisode && duration > 0 && currentTime / duration >= 0.9;
            if (shouldShowNext !== showNextButtonRef.current) {
                showNextButtonRef.current = shouldShowNext;
                setShowNextButton(shouldShowNext);
            }
        }
    }

    const applySource = useCallback(
        (source: AnimeStreamSource) => {
            const url = resolveSourceUrl(source);
            if (!url) return false;

            const thumbnail = (source?.subtitles || []).find(isThumbnailTrack);
            setSrc(url);
            setSubtitles(resolveSourceSubtitles(source));
            setThumbnailProxyUrl(thumbnail?.proxyUrl || thumbnail?.url || "");
            updateDownloadLink(url);
            return true;
        },
        [updateDownloadLink],
    );

    useEffect(() => {
        if (!streamEnabled || !streamsFetched) return;

        if (!playableSources.length) {
            fallbackRef.current?.();
            return;
        }

        setSources(playableSources);
        setSourceIndex(0);
        applySource(playableSources[0]);

        if (intro || outro) {
            const convertedSkipTimes = toSkipTimes(intro, outro);
            setSkipTimes(convertedSkipTimes);

            if (convertedSkipTimes.length > 0) {
                const estimatedDuration =
                    player.current?.duration || totalDuration || 1440;
                const vttContent = generateSkipTimesVtt(
                    convertedSkipTimes,
                    estimatedDuration,
                    skipLabel,
                );
                const blob = new Blob([vttContent], { type: "text/vtt" });
                setVttUrl(URL.createObjectURL(blob));
            }
        }
        // `totalDuration` and `skipLabel` are read at source-apply time by design.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [applySource, intro, outro, playableSources, streamEnabled, streamsFetched]);

    const handleSourceError = () => {
        // Ignore errors fired while the player is still waiting for a source.
        if (!src) return;

        const nextIndex = sourceIndex + 1;
        if (nextIndex < sources.length) {
            setSourceIndex(nextIndex);
            applySource(sources[nextIndex]);
            return;
        }

        fallbackRef.current?.();
    };

    const toggleAutoPlay = () => setAutoPlay(!autoPlay);
    const toggleAutoNext = () => setAutoNext(!autoNext);
    const toggleAutoSkip = () => setAutoSkip(!autoSkip);

    const handlePlayNext = () => {
        if (!hasNextEpisode || nextNavigationRef.current) return;

        nextNavigationRef.current = true;
        showNextButtonRef.current = false;
        setShowNextButton(false);
        onNextEpisode();
    };

    const handlePlaybackEnded = async () => {
        if (hasNextEpisode) {
            showNextButtonRef.current = true;
            setShowNextButton(true);
        }

        if (!autoNext || !hasNextEpisode || nextNavigationRef.current) return;

        nextNavigationRef.current = true;
        try {
            player.current?.pause();

            await new Promise((resolve) => setTimeout(resolve, 200)); // Delay for transition
            await onEpisodeEnd();
        } catch (error) {
            // Silent error handling
        }
    };

    useEffect(() => {
        if (canPlay) {
            // If the player is ready to play, we can set the current time
            setShowLoader(false);
        } else if (seeking || waiting) {
            setShowLoader(true);
        } else {
            // If the player is not ready, we show the loader
            setShowLoader(true);
        }
    }, [canPlay, seeking, waiting]);

    return (
        <>
            <div
                style={{ animation: "popIn 0.25s ease-in-out" }}
                className="relative"
            >
                <MediaPlayer
                    className="player"
                    title={`${animeVideoTitle} - Episode ${episodeNumber}`}
                    src={playerSrc}
                    autoPlay={autoPlay}
                    volume={volume}
                    muted={muted}
                    onVolumeChange={(detail) =>
                        setVolume(detail.volume, detail.muted)
                    }
                    crossOrigin
                    playsInline
                    keyShortcuts={PLAYER_KEY_SHORTCUTS}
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
                                    {...(subtitle.default ||
                                    subtitle.lang === "English"
                                        ? { default: true }
                                        : {})}
                                />
                            ))}
                    </MediaProvider>

                    {/* Custom Loading Overlay */}
                    {showLoader && <CustomLoader />}

                    <DefaultAudioLayout icons={defaultLayoutIcons} />
                    <DefaultVideoLayout
                        icons={defaultLayoutIcons}
                        thumbnails={thumbnailVttUrl || undefined}
                        slots={{
                            downloadButton: (
                                <PlayerRightControls
                                    fileName={`${animeVideoTitle || "anveshna"}-episode-${episodeNumber || "1"}`}
                                    onSeekFeedback={showPlayerFeedback}
                                />
                            ),
                        }}
                    />

                    {playerFeedback && (
                        <PlayerFeedback
                            key={playerFeedback.id}
                            variant={playerFeedback.variant}
                            seconds={playerFeedback.seconds}
                        />
                    )}

                    <NextEpisodeButton
                        show={showNextButton}
                        visible={controlsVisible}
                        episodeNumber={nextEpisodeNumber}
                        onClick={handlePlayNext}
                    />
                </MediaPlayer>
            </div>

            <PlayerMenu
                autoPlay={autoPlay}
                autoSkip={autoSkip}
                autoNext={autoNext}
                onToggleAutoPlay={toggleAutoPlay}
                onToggleAutoSkip={toggleAutoSkip}
                onToggleAutoNext={toggleAutoNext}
                onPrevEpisode={onPrevEpisode}
                onNextEpisode={handlePlayNext}
            />
        </>
    );
}
