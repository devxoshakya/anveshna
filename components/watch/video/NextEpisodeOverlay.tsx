"use client";

import { FaTimes } from "react-icons/fa";
import { TbPlayerTrackNext } from "react-icons/tb";

type NextEpisodeOverlayProps = {
  show: boolean;
  countdown: number | null;
  nextEpisodeNumber?: number;
  onPlayNext: () => void;
  onCancel: () => void;
};

export function NextEpisodeOverlay({
  show,
  countdown,
  nextEpisodeNumber,
  onPlayNext,
  onCancel,
}: NextEpisodeOverlayProps) {
  if (!show) return null;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 text-white">
      <div className="w-full max-w-sm px-6 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-white/60">
          Up Next
        </p>
        <p className="mt-1 text-2xl font-bold">
          {nextEpisodeNumber ? `Episode ${nextEpisodeNumber}` : "Next Episode"}
        </p>
        {countdown !== null && (
          <p className="mt-1 text-sm text-white/75">
            Playing in {Math.max(countdown, 0)}s
          </p>
        )}

        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayNext}
            className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-bold text-black transition hover:bg-white/80"
          >
            <TbPlayerTrackNext className="text-base" />
            Play Next
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 rounded-md border border-white/30 px-4 py-2 text-sm font-bold text-white transition hover:bg-white/10"
          >
            <FaTimes className="text-xs" />
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
