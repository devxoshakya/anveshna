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
import {
    fetchAnimeStreams,
    type AnimeStreamSource,
    type AnimeStreamSubtitle,
} from "@/hooks/useApi";
import { NextEpisodeButton } from "./NextEpisodeButton";
import {
    DefaultAudioLayout,
    defaultLayoutIcons,
    DefaultVideoLayout,
} from "@vidstack/react/player/layouts/default";
import {
    TbCamera,
    TbPlayerTrackPrev,
    TbPlayerTrackNext,
    TbRewindBackward10,
    TbRewindForward10,
} from "react-icons/tb";
import {
    FaBackwardFast,
    FaCheck,
    FaForwardFast,
    FaPause,
    FaPlay,
} from "react-icons/fa6";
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

const PLAYER_KEY_SHORTCUTS: MediaKeyShortcuts = {
    ...MEDIA_KEY_SHORTCUTS,
    // J/K/L are handled globally so they work without the player being focused.
    togglePaused: "Space",
    seekBackward: "ArrowLeft",
    seekForward: "ArrowRight",
};

function isThumbnailTrack(track: AnimeStreamSubtitle) {
    const url = String(track?.proxyUrl || track?.url || "").toLowerCase();
    const kind = String((track as { kind?: string })?.kind || "").toLowerCase();
    const label = String(track?.label || track?.lang || "").toLowerCase();
    return (
        kind === "thumbnails" ||
        label === "thumbnails" ||
        url.includes("thumbnails") ||
        url.includes("/preview/") ||
        url.includes("%2fpreview%2f")
    );
}

// The thumbnail VTT uses paths relative to the original file, so point each
// sprite at the API's binary proxy before handing the VTT to Vidstack.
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
    const [showNextButton, setShowNextButton] = useState<boolean>(false);
    const showNextButtonRef = useRef(false);
    const nextNavigationRef = useRef(false);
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
                return !isThumbnailTrack(track);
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
        setShowNextButton(false);
        showNextButtonRef.current = false;
        nextNavigationRef.current = false;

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
                const vttContent = generateWebVTTFromSkipTimes(
                    skipTimes,
                    duration,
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
                localStorage.getItem("all_episode_times") || "{}",
            );
            allPlaybackInfo[episodeId] = playbackInfo;
            localStorage.setItem(
                "all_episode_times",
                JSON.stringify(allPlaybackInfo),
            );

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

    function generateWebVTTFromSkipTimes(
        skipTimes: SkipTime[],
        totalDuration: number,
    ): string {
        let vttString = "WEBVTT\n\n";
        let previousEndTime = 0;

        const sortedSkipTimes = skipTimes.sort(
            (a, b) => a.interval.startTime - b.interval.startTime,
        );

        sortedSkipTimes.forEach((skipTime, index) => {
            const { startTime, endTime } = skipTime.interval;
            const skipType =
                skipTime.skipType.toUpperCase() === "OP" ? "Opening" : "Outro";

            // Insert default title chapter before this skip time if there's a gap
            if (previousEndTime < startTime) {
                vttString += `${formatTime(previousEndTime)} --> ${formatTime(
                    startTime,
                )}\n`;
                vttString += `${animeVideoTitle} - Episode ${episodeNumber}\n\n`;
            }

            // Insert this skip time
            vttString += `${formatTime(startTime)} --> ${formatTime(endTime)}\n`;
            vttString += `${skipType}\n\n`;
            previousEndTime = endTime;

            // Insert default title chapter after the last skip time
            if (
                index === sortedSkipTimes.length - 1 &&
                endTime < totalDuration
            ) {
                vttString += `${formatTime(endTime)} --> ${formatTime(
                    totalDuration,
                )}\n`;
                vttString += `${animeVideoTitle} - Episode ${episodeNumber}\n\n`;
            }
        });

        return vttString;
    }

    // Add this helper function to convert intro/outro to SkipTime format
    function convertIntroOutroToSkipTimes(
        introData?: { start: number; end: number },
        outroData?: { start: number; end: number },
    ): SkipTime[] {
        const skipTimes: SkipTime[] = [];

        if (introData) {
            skipTimes.push({
                interval: {
                    startTime: introData.start,
                    endTime: introData.end,
                },
                skipType: "op",
            });
        }

        if (outroData) {
            skipTimes.push({
                interval: {
                    startTime: outroData.start,
                    endTime: outroData.end,
                },
                skipType: "ed",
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

        const thumbnail = (source?.subtitles || []).find(isThumbnailTrack);
        setSrc(url);
        setSubtitles(resolveSourceSubtitles(source));
        setThumbnailProxyUrl(thumbnail?.proxyUrl || thumbnail?.url || "");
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
        setThumbnailProxyUrl("");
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
                const convertedSkipTimes = convertIntroOutroToSkipTimes(
                    intro,
                    outro,
                );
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

            <div
                id="player-menu"
                className="flex items-center md:gap-2 px-1 md:px-2 overflow-x-auto rounded bg-accent no-scrollbar"
            >
                <Button onClick={toggleAutoPlay} className="flex gap-1">
                    {autoPlay ? (
                        <FaCheck className="mt-0.5" />
                    ) : (
                        <RiCheckboxBlankFill className="mt-0.5" />
                    )}{" "}
                    Autoplay
                </Button>
                <Button
                    $autoskip
                    onClick={toggleAutoSkip}
                    className="flex gap-1"
                >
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
                <Button onClick={handlePlayNext} className="flex gap-1">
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
