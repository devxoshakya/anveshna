import { QueryClient } from "@tanstack/react-query";

export const STALE_TIME = {
  home: 30 * 60 * 1000,
  trending: 60 * 60 * 1000,
  popular: 6 * 60 * 60 * 1000,
  topRated: 6 * 60 * 60 * 1000,
  detail: 30 * 60 * 1000,
  search: 5 * 60 * 1000,
  episodes: 2 * 60 * 1000,
  // Stream URLs can expire server-side, so keep this conservative.
  stream: 10 * 60 * 1000,
} as const;

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME.detail,
        gcTime: 30 * 60 * 1000,
        retry: 2,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
        // Anime metadata is static enough that focus refetches are noise.
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (typeof window === "undefined") return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
