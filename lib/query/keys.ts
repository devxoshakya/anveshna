export interface TrendingQueryParams {
  view: "compact" | "expanded";
  page: number;
  perPage: number;
  season: string | null;
  year: string | null;
}

export interface SearchQueryParams {
  query: string;
  filters: Record<string, unknown>;
  page: number;
}

export interface StreamQueryParams {
  id: string;
  episode: string | number;
  provider: string;
  language: string;
}

export const queryKeys = {
  anime: {
    all: ["anime"] as const,
    home: () => ["anime", "home"] as const,
    trending: (params: TrendingQueryParams) =>
      ["anime", "trending", params] as const,
    popular: (params: { page: number; perPage: number }) =>
      ["anime", "popular", params] as const,
    topRated: (params: { page: number; perPage: number }) =>
      ["anime", "top-rated", params] as const,
    detail: (id: string) => ["anime", "detail", id] as const,
    episodes: (id: string) => ["anime", "episodes", id] as const,
    search: (params: SearchQueryParams) =>
      ["anime", "search", params] as const,
    stream: (params: StreamQueryParams) =>
      ["anime", "stream", params] as const,
  },
};
