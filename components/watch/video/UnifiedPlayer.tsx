"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styled from "styled-components";
import { TbPlayerTrackPrev, TbPlayerTrackNext } from "react-icons/tb";
import { FaCheck } from "react-icons/fa";
import { RiCheckboxBlankFill } from "react-icons/ri";
import { Player } from "./Player";
import { NextEpisodeButton } from "./NextEpisodeButton";

const Button = styled.button<{ $active?: boolean }>`
  padding: 0.25rem;
  font-size: 0.8rem;
  border: none;
  margin-right: 0.25rem;
  border-radius: var(--global-border-radius);
  cursor: pointer;
  background-color: var(--global-div);
  color: var(--global-text);
  transition: all 0.2s ease;

  svg {
    margin-bottom: -0.1rem;
    color: grey;
  }

  @media (max-width: 500px) {
    font-size: 0.7rem;
  }

  ${({ $active }) =>
    $active &&
    `
    background-color: var(--primary-accent);
    color: white;
    svg {
      color: white;
    }
  `}

  &:hover {
    opacity: 0.8;
  }
`;

const PlayerContainer = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 16/9;
  border-radius: 8px;
  overflow: hidden;
  animation: popIn 0.25s ease-in-out;
`;

const IframeContainer = styled.div`
  position: relative;
  width: 100%;
  height: 100%;

  iframe {
    width: 100%;
    height: 100%;
    border: none;
    border-radius: 8px;
  }
`;

const MEGAPLAY_EMBED_BASE = "https://megaplay.buzz/stream/ani";

function buildMegaPlayEmbedUrl(
  anilistId?: string | number,
  episodeNumber?: string | number,
  language: string = "sub",
) {
  if (!anilistId || !episodeNumber) return "";

  const normalizedLanguage = language.toLowerCase() === "dub" ? "dub" : "sub";

  return `${MEGAPLAY_EMBED_BASE}/${encodeURIComponent(String(anilistId))}/${encodeURIComponent(String(episodeNumber))}/${normalizedLanguage}`;
}

type UnifiedPlayerProps = {
  episodeId: string;
  anilistId?: string | number;
  category?: string;
  banner?: string;
  malId?: string;
  episodeNumber?: string;
  updateDownloadLink?: (link: string) => void;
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

const noop = () => {};

export function UnifiedPlayer(props: UnifiedPlayerProps) {
  const {
    anilistId,
    updateDownloadLink = noop,
    onEpisodeEnd,
    onPrevEpisode,
    onNextEpisode,
    episodeNumber,
    animeTitle,
    serverName = "hls",
    language = "sub",
    banner,
    hasNextEpisode = false,
    nextEpisodeNumber,
    onFallbackToIframe,
  } = props;

  if (serverName === "iframe") {
    return (
      <IframePlayer
        anilistId={anilistId}
        episodeNumber={episodeNumber}
        language={language}
        hasNextEpisode={hasNextEpisode}
        nextEpisodeNumber={nextEpisodeNumber}
        onPrevEpisode={onPrevEpisode}
        onNextEpisode={onNextEpisode}
        animeTitle={animeTitle}
      />
    );
  }

  return (
    <Player
      episodeId={props.episodeId}
      anilistId={anilistId ? String(anilistId) : undefined}
      banner={banner}
      malId={props.malId}
      updateDownloadLink={updateDownloadLink}
      onEpisodeEnd={onEpisodeEnd}
      onPrevEpisode={onPrevEpisode}
      onNextEpisode={onNextEpisode}
      animeTitle={animeTitle}
      episodeNumber={episodeNumber}
      language={language}
      hasNextEpisode={hasNextEpisode}
      nextEpisodeNumber={nextEpisodeNumber}
      onFallbackToIframe={onFallbackToIframe}
    />
  );
}

type IframePlayerProps = {
  anilistId?: string | number;
  episodeNumber?: string;
  language: string;
  hasNextEpisode: boolean;
  nextEpisodeNumber?: number;
  onPrevEpisode: () => void;
  onNextEpisode: () => void;
  animeTitle?: string;
};

function IframePlayer({
  anilistId,
  episodeNumber,
  language,
  hasNextEpisode,
  nextEpisodeNumber,
  onPrevEpisode,
  onNextEpisode,
  animeTitle,
}: IframePlayerProps) {
  const [autoNext, setAutoNext] = useState(true);
  const [showNextButton, setShowNextButton] = useState(false);
  const autoNextHandledRef = useRef(false);
  const showNextButtonRef = useRef(false);

  const iframeSrc = useMemo(
    () => buildMegaPlayEmbedUrl(anilistId, episodeNumber, language),
    [anilistId, episodeNumber, language],
  );

  useEffect(() => {
    setShowNextButton(false);
    showNextButtonRef.current = false;
    autoNextHandledRef.current = false;
  }, [iframeSrc]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes("megaplay.buzz")) return;

      let data = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== "object") return;

      const time = Number(data.time ?? data.currentTime);
      const duration = Number(data.duration);
      const playbackRatio =
        Number.isFinite(time) && Number.isFinite(duration) && duration > 0
          ? time / duration
          : 0;

      if (hasNextEpisode && playbackRatio >= 0.9 && !showNextButtonRef.current) {
        showNextButtonRef.current = true;
        setShowNextButton(true);
      }

      if (data.event === "complete" && hasNextEpisode) {
        showNextButtonRef.current = true;
        setShowNextButton(true);

        if (autoNext && !autoNextHandledRef.current) {
          autoNextHandledRef.current = true;
          onNextEpisode();
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [autoNext, hasNextEpisode, onNextEpisode]);

  const handlePlayNext = () => {
    if (!hasNextEpisode || autoNextHandledRef.current) return;

    autoNextHandledRef.current = true;
    showNextButtonRef.current = false;
    setShowNextButton(false);
    onNextEpisode();
  };

  return (
    <>
      <PlayerContainer>
        <IframeContainer>
          {iframeSrc ? (
            <iframe
              src={iframeSrc}
              title={`${animeTitle || "Anime"} - Episode ${episodeNumber}`}
              width="100%"
              height="100%"
              allowFullScreen
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-card text-sm text-muted-foreground">
              No stream available for this episode.
            </div>
          )}
        </IframeContainer>
        <NextEpisodeButton
          show={showNextButton}
          episodeNumber={nextEpisodeNumber}
          onClick={handlePlayNext}
        />
      </PlayerContainer>

      <div
        id="player-menu"
        className="flex items-center md:gap-2 px-1 md:px-2 overflow-x-auto rounded bg-accent no-scrollbar mt-2"
      >
        <Button
          $active={autoNext}
          onClick={() => setAutoNext((value) => !value)}
          className="flex gap-1"
        >
          {autoNext ? (
            <FaCheck className="mt-0.5" />
          ) : (
            <RiCheckboxBlankFill className="mt-0.5" />
          )}
          Auto Next
        </Button>

        <Button className="flex gap-1" onClick={onPrevEpisode}>
          <TbPlayerTrackPrev className="mt-0.5" /> Prev
        </Button>

        <Button onClick={handlePlayNext} className="flex gap-1">
          <TbPlayerTrackNext className="mt-0.5" /> Next
        </Button>
      </div>
    </>
  );
}

export default UnifiedPlayer;
