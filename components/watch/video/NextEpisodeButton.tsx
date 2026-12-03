"use client";

import styled, { keyframes } from "styled-components";
import { TbPlayerTrackNext } from "react-icons/tb";

const nextEpisodeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const NextButton = styled.button`
  position: absolute;
  right: 0.75rem;
  bottom: 5.25rem;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  max-width: calc(100% - 1.5rem);
  padding: 0.55rem 0.85rem;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 0.5rem;
  background: #f4f4f4;
  color: #111;
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  animation: ${nextEpisodeIn} 0.35s ease-out both;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease;

  svg {
    flex-shrink: 0;
    font-size: 1rem;
  }

  &:hover {
    background: #fff;
    border-color: #fff;
    transform: translateY(-1px);
  }

  &:active {
    transform: translateY(0) scale(0.98);
  }

  &:focus-visible {
    outline: 2px solid #4e9cf6;
    outline-offset: 2px;
  }

  @media (max-width: 640px) {
    right: 0.5rem;
    bottom: 4.25rem;
    padding: 0.45rem 0.65rem;
    font-size: 0.7rem;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
  }
`;

type NextEpisodeButtonProps = {
  show: boolean;
  episodeNumber?: number;
  onClick: () => void;
};

export function NextEpisodeButton({
  show,
  episodeNumber,
  onClick,
}: NextEpisodeButtonProps) {
  if (!show) return null;

  return (
    <NextButton
      type="button"
      onClick={onClick}
      aria-label={
        episodeNumber ? `Play episode ${episodeNumber}` : "Play next episode"
      }
    >
      <TbPlayerTrackNext />
      {episodeNumber ? `Next Episode ${episodeNumber}` : "Next Episode"}
    </NextButton>
  );
}
