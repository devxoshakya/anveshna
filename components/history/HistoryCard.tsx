import type { WatchHistoryEntry } from "@/lib/watch-history";
import { Play, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface HistoryCardProps {
  entry: WatchHistoryEntry;
  onRemove: (animeId: string) => void;
}

export function HistoryCard({ entry, onRemove }: HistoryCardProps) {
  const hasProgress = entry.playbackInfo.currentTime > 0;

  return (
    <div className="group relative bg-card rounded-lg overflow-hidden border border-border/40">
      <div className="relative aspect-video bg-muted">
        <Image
          src={
            entry.episodeImage ||
            entry.animeImage ||
            entry.cover ||
            "/placeholder-anime.jpg"
          }
          alt={entry.animeTitle || "Anime"}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover"
        />

        <button
          type="button"
          aria-label="Remove from watch history"
          className="absolute top-3 right-3 bg-black/70 hover:bg-black/90 rounded-full p-1.5 text-white opacity-0 group-hover:opacity-100 transition-all duration-200 z-10"
          onClick={() => onRemove(entry.animeId)}
        >
          <X className="w-4 h-4" />
        </button>

        <div className="absolute bottom-3 left-3">
          <span className="bg-black/80 text-white text-sm font-medium px-2 py-1 rounded">
            EP {entry.episodeNumber}
          </span>
        </div>

        {hasProgress && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/30">
            <div
              className="h-full bg-red-500"
              style={{
                width: `${Math.max(
                  entry.playbackInfo.playbackPercentage,
                  5,
                )}%`,
              }}
            />
          </div>
        )}

        <Link
          href={`/watch/${entry.animeId}?ep=${entry.episodeNumber}`}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20"
          aria-label={`Continue ${entry.animeTitle || "anime"} episode ${
            entry.episodeNumber
          }`}
        >
          <div className="bg-white/90 rounded-full p-3">
            <Play className="w-6 h-6 fill-black text-black" />
          </div>
        </Link>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-foreground mb-1 line-clamp-1 text-base">
          {entry.animeTitle || "Unknown Anime"}
        </h3>
      </div>
    </div>
  );
}
