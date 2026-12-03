"use client";

import styled, { keyframes } from "styled-components";

const nextEpisodeGlow = keyframes`
  0% {
    box-shadow:
      0 8px 22px rgba(0, 0, 0, 0.35),
      0 0 0 0 rgba(255, 255, 255, 0.3);
  }
  70% {
    box-shadow:
      0 8px 22px rgba(0, 0, 0, 0.35),
      0 0 0 10px rgba(255, 255, 255, 0);
  }
  100% {
    box-shadow:
      0 8px 22px rgba(0, 0, 0, 0.35),
      0 0 0 0 rgba(255, 255, 255, 0);
  }
`;

const NextButton = styled.button`
  position: absolute;
  right: 0.75rem;
  bottom: 4.75rem;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: calc(100% - 1.5rem);
  margin-bottom: 4px;
  padding: 0.55rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.55);
  border-radius: 0.375rem;
  background: rgba(229, 231, 235, 0.96);
  color: #111827;
  font-size: 0.88rem;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.35);
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(6px) scale(0.98);
  will-change: opacity, transform;
  animation: ${nextEpisodeGlow} 2.8s ease-out infinite;
  transition:
    opacity 0.2s ease,
    visibility 0.2s ease,
    transform 0.2s ease,
    background 0.2s ease,
    border-color 0.2s ease;

  &[data-visible="true"] {
    opacity: 1;
    visibility: visible;
    pointer-events: auto;
    transform: translateY(0) scale(1);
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
    bottom: 3.9rem;
    padding: 0.45rem 0.75rem;
    font-size: 0.75rem;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    transition: none;
  }
`;

type NextEpisodeButtonProps = {
  show: boolean;
  visible?: boolean;
  episodeNumber?: number;
  onClick: () => void;
};

export function NextEpisodeButton({
  show,
  visible = true,
  episodeNumber,
  onClick,
}: NextEpisodeButtonProps) {
  if (!show) return null;

  return (
    <NextButton
      type="button"
      data-visible={visible}
      onClick={onClick}
      aria-label={
        episodeNumber ? `Play episode ${episodeNumber}` : "Play next episode"
      }
    >
      Next Episode
    </NextButton>
  );
}
