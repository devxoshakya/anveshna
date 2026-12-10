"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, Shuffle, X } from "lucide-react";
import { fetchSearchFeed, fetchTrendingFeed } from "@/lib/api";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { STALE_TIME } from "@/lib/query/client";
import { queryKeys } from "@/lib/query/keys";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { SearchPreview, type SearchPreviewResult } from "./SearchPreview";

const RESULTS_LIMIT = 5;
const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 220;

interface SearchBoxProps {
  className?: string;
  autoFocus?: boolean;
  withActions?: boolean;
  onNavigate?: () => void;
  onEscape?: () => void;
}

export function SearchBox({
  className,
  autoFocus = false,
  withActions = true,
  onNavigate,
  onEscape,
}: SearchBoxProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const listId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [shuffling, setShuffling] = useState(false);

  const debouncedQuery = useDebouncedValue(query.trim(), DEBOUNCE_MS);
  const preview = useQuery({
    queryKey: queryKeys.anime.search({
      query: debouncedQuery,
      filters: { perPage: RESULTS_LIMIT, scope: "preview" },
      page: 1,
    }),
    queryFn: ({ signal }) =>
      fetchSearchFeed({
        q: debouncedQuery,
        page: 1,
        perPage: RESULTS_LIMIT,
        signal,
      }),
    enabled: debouncedQuery.length >= MIN_QUERY_LENGTH,
    staleTime: STALE_TIME.search,
  });

  const results = (preview.data?.data ?? []) as SearchPreviewResult[];
  const loading =
    preview.isFetching ||
    (query.trim().length >= MIN_QUERY_LENGTH &&
      debouncedQuery !== query.trim());

  const close = useCallback(() => setOpen(false), []);

  const searchAll = useCallback(() => {
    const value = query.trim();
    if (!value) return;

    setOpen(false);
    onNavigate?.();
    router.push(
      `/search?query=${encodeURIComponent(value)}&sort=POPULARITY_DESC&type=ANIME`,
    );
  }, [onNavigate, query, router]);

  const openAnime = useCallback(
    (result: SearchPreviewResult) => {
      setOpen(false);
      onNavigate?.();
      router.push(`/watch/${result.id}`);
    },
    [onNavigate, router],
  );

  const shuffle = useCallback(async () => {
    if (shuffling) return;

    setShuffling(true);
    try {
      const response = await queryClient.fetchQuery({
        queryKey: queryKeys.anime.trending({
          view: "compact",
          page: 1,
          perPage: 20,
          season: null,
          year: null,
        }),
        queryFn: ({ signal }) =>
          fetchTrendingFeed({
            view: "compact",
            page: 1,
            perPage: 20,
            signal,
          }),
        staleTime: STALE_TIME.trending,
      });
      const list = Array.isArray(response?.data) ? response.data : [];
      if (list.length === 0) return;

      const pick = list[Math.floor(Math.random() * list.length)];
      onNavigate?.();
      router.push(`/watch/${pick.id}`);
    } finally {
      setShuffling(false);
    }
  }, [onNavigate, queryClient, router, shuffling]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);

  useEffect(() => {
    const handleShortcut = (event: globalThis.KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k") {
        return;
      }
      if (!inputRef.current || inputRef.current.offsetParent === null) return;

      event.preventDefault();
      inputRef.current.focus();
      if (query.trim().length >= MIN_QUERY_LENGTH) setOpen(true);
    };

    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [query]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const total = results.length;

    if (event.key === "ArrowDown" && total > 0) {
      event.preventDefault();
      setOpen(true);
      setSelectedIndex((current) =>
        current === null ? 0 : (current + 1) % total,
      );
      return;
    }

    if (event.key === "ArrowUp" && total > 0) {
      event.preventDefault();
      setOpen(true);
      setSelectedIndex((current) =>
        current === null ? total - 1 : (current - 1 + total) % total,
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (selectedIndex !== null && results[selectedIndex]) {
        openAnime(results[selectedIndex]);
      } else {
        searchAll();
      }
      return;
    }

    if (event.key === "Escape") {
      if (open) {
        event.preventDefault();
        close();
      } else {
        onEscape?.();
        inputRef.current?.blur();
      }
    }
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    setSelectedIndex(null);
    if (value.trim().length >= MIN_QUERY_LENGTH) setOpen(true);
    else setOpen(false);
  };

  const showPreview = open && query.trim().length >= MIN_QUERY_LENGTH;

  return (
    <form
      ref={rootRef}
      role="search"
      className={cn("flex w-full items-center gap-2", className)}
      onSubmit={(event) => {
        event.preventDefault();
        searchAll();
      }}
    >
      <div className="relative min-w-0 flex-1">
        <div className="flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
          <label htmlFor={listId} className="sr-only">
            Search anime
          </label>
          <input
            ref={inputRef}
            id={listId}
            type="text"
            value={query}
            autoFocus={autoFocus}
            autoComplete="off"
            placeholder="Search Anime"
            role="combobox"
            aria-expanded={showPreview}
            aria-controls={`${listId}-results`}
            aria-autocomplete="list"
            onChange={(event) => handleQueryChange(event.target.value)}
            onFocus={() => {
              if (query.trim().length >= MIN_QUERY_LENGTH) setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                handleQueryChange("");
                inputRef.current?.focus();
              }}
              className="rounded p-0.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
          <kbd className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
            ⌘K
          </kbd>
        </div>

        {showPreview ? (
          <div id={`${listId}-results`}>
            <SearchPreview
              results={results}
              query={query.trim()}
              selectedIndex={selectedIndex}
              loading={loading}
              onSelect={openAnime}
              onHover={setSelectedIndex}
              onViewAll={searchAll}
              className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-50"
            />
          </div>
        ) : null}
      </div>

      {withActions ? (
        <>
          <button
            type="submit"
            aria-label="Search"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card transition-colors hover:bg-accent"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Shuffle to a random anime"
            disabled={shuffling}
            onClick={shuffle}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card transition-colors hover:bg-accent disabled:opacity-60"
          >
            {shuffling ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Shuffle className="h-5 w-5" />
            )}
          </button>
        </>
      ) : null}
    </form>
  );
}
