"use client";

import { ArrowDown, ArrowRight, ArrowUp, CornerDownLeft, Layers3, Star, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchPreviewResult {
  id: string | number;
  title?: {
    english?: string | null;
    romaji?: string | null;
    userPreferred?: string | null;
  };
  year?: number | string | null;
  releaseDate?: string | null;
  type?: string | null;
  format?: string | null;
  totalEpisodes?: number | null;
  episodes?: number | null;
  rating?: number | null;
  image?: string | null;
}

interface SearchPreviewProps {
  results: SearchPreviewResult[];
  query: string;
  selectedIndex: number | null;
  loading: boolean;
  onSelect: (result: SearchPreviewResult) => void;
  onHover: (index: number) => void;
  onViewAll: () => void;
  className?: string;
}

const titleOf = (result: SearchPreviewResult) =>
  result.title?.english ||
  result.title?.romaji ||
  result.title?.userPreferred ||
  "Untitled";

const yearOf = (result: SearchPreviewResult) =>
  result.year || result.releaseDate?.slice(0, 4);

export function SearchPreview({
  results,
  query,
  selectedIndex,
  loading,
  onSelect,
  onHover,
  onViewAll,
  className,
}: SearchPreviewProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-card shadow-2xl shadow-black/40",
        className,
      )}
      role="listbox"
      aria-label="Search results"
    >
      <div className="max-h-[min(60vh,24rem)] overflow-y-auto">
        {loading ? (
          <div className="space-y-1 p-2" aria-busy="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex h-16 items-center gap-3 px-2">
                <div className="h-14 w-10 animate-pulse rounded bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : results.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">
            No results for “{query}”.
          </p>
        ) : (
          results.map((result, index) => {
            const title = titleOf(result);
            const year = yearOf(result);
            const episodeCount = result.totalEpisodes || result.episodes;
            const isSelected = index === selectedIndex;

            return (
              <button
                key={result.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                title={title}
                onMouseEnter={() => onHover(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSelect(result)}
                className={cn(
                  "flex w-full items-center gap-3 border-b border-border/40 px-3 py-1.5 text-left transition-colors last:border-b-0",
                  isSelected
                    ? "bg-indigo-500/15 ring-1 ring-inset ring-indigo-400/70"
                    : "hover:bg-accent/60",
                )}
              >
                <span className="h-14 w-10 shrink-0 overflow-hidden rounded bg-muted">
                  {result.image ? (
                    <img
                      src={result.image}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold sm:text-base">
                    {title}
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-muted-foreground sm:text-xs">
                    {year ? <span>{year}</span> : null}
                    {result.type ? (
                      <span className="rounded border border-border/70 px-1.5 py-0.5">
                        {result.format || result.type}
                      </span>
                    ) : null}
                    {episodeCount ? (
                      <span className="inline-flex items-center gap-1 rounded border border-border/70 px-1.5 py-0.5">
                        <Layers3 className="h-3 w-3" />
                        {episodeCount}
                      </span>
                    ) : null}
                    {result.rating ? (
                      <span className="inline-flex items-center gap-1 rounded border border-border/70 px-1.5 py-0.5">
                        <Star className="h-3 w-3" />
                        {result.rating}
                      </span>
                    ) : null}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/70 px-3 py-2">
        <div className="hidden items-center gap-1.5 text-[11px] text-muted-foreground sm:flex">
          <ArrowUp className="h-3.5 w-3.5" />
          <ArrowDown className="h-3.5 w-3.5" />
          <span>to navigate</span>
          <CornerDownLeft className="ml-1 h-3.5 w-3.5" />
          <span>to select</span>
          <X className="ml-1 h-3.5 w-3.5" />
          <span>Esc to exit</span>
        </div>
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onViewAll}
          className="ml-auto inline-flex items-center gap-1.5 rounded px-1 py-0.5 text-xs font-extrabold uppercase tracking-wide hover:text-primary"
        >
          View all
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
