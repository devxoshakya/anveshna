import { fetchAnimeStreams, type EpisodeStreams } from "@/lib/api";
import { mergeStreamResults } from "@/lib/player/sources";
import { STALE_TIME } from "@/lib/query/client";
import { queryKeys } from "@/lib/query/keys";
import { useQueries } from "@tanstack/react-query";
import { useMemo } from "react";

const PROVIDERS = ["megaplay", "anikoto"] as const;

interface StreamSourceOptions {
  animeId: string;
  episode: string | number;
  language: string;
  enabled: boolean;
}

export function useStreamSources({
  animeId,
  episode,
  language,
  enabled,
}: StreamSourceOptions) {
  const results = useQueries({
    queries: PROVIDERS.map((provider) => ({
      queryKey: queryKeys.anime.stream({
        id: animeId,
        episode,
        provider,
        language,
      }),
      queryFn: ({ signal }: { signal: AbortSignal }) =>
        fetchAnimeStreams(animeId, episode, {
          provider,
          type: language,
          signal,
        }),
      enabled,
      staleTime: STALE_TIME.stream,
      gcTime: 5 * 60 * 1000,
      // Fall back to the iframe server instead of retrying a dead provider.
      retry: 0,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    })),
  });

  const [megaplay, anikoto] = results;

  const settled = useMemo(
    () =>
      [megaplay, anikoto].map(
        (result): PromiseSettledResult<EpisodeStreams> =>
          result.isError
            ? { status: "rejected", reason: result.error }
            : { status: "fulfilled", value: result.data as EpisodeStreams },
      ),
    [
      megaplay.isError,
      megaplay.data,
      megaplay.error,
      anikoto.isError,
      anikoto.data,
      anikoto.error,
    ],
  );

  const merged = useMemo(() => mergeStreamResults(settled), [settled]);

  return {
    ...merged,
    loading: results.some((result) => result.isPending),
    fetched: results.every((result) => result.isFetched),
    failed: results.every((result) => result.isError),
  };
}
