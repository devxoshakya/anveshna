import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import axios from "axios";
import { useHomeFeed } from "@/hooks/useHomeFeed";
import { useSearchResults } from "@/hooks/useSearchResults";
import type { SearchFiltersState } from "@/hooks/useSearchState";
import { useTrendingFeed } from "@/hooks/useTrendingFeed";
import { useWatchAnime } from "@/hooks/useWatchAnime";
import { anyOption, sortOptions } from "@/hooks/useFilters";

const originalAdapter = axios.defaults.adapter;

const filters: SearchFiltersState = {
  genres: [{ value: "Action", label: "Action" }],
  year: anyOption,
  season: anyOption,
  format: anyOption,
  status: anyOption,
  sort: sortOptions[0],
};

function targetOf(config: { url?: string }) {
  const proxy = new URL(config.url ?? "/", "http://app.test");
  return new URL(proxy.searchParams.get("url") ?? "http://api.test");
}

function mockApi(handler: (target: URL) => unknown) {
  axios.defaults.adapter = (async (config: any) => ({
    data: handler(targetOf(config)),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  })) as any;
}

function mockApiError(handler: (target: URL) => Error) {
  axios.defaults.adapter = (async (config: any) => {
    throw handler(targetOf(config));
  }) as any;
}

function anime(id: number) {
  return { id, title: { english: `Anime ${id}`, romaji: `Anime ${id}` } };
}

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe("useHomeFeed", () => {
  test("slices the feed for the grid and sidebar", async () => {
    mockApi((target) => {
      expect(target.pathname).toBe("/api/home");
      expect(target.searchParams.get("perPage")).toBe("5");
      return {
        data: {
          trending: Array.from({ length: 8 }, (_, index) => anime(index + 1)),
          popular: Array.from({ length: 8 }, (_, index) => anime(index + 10)),
          topRated: Array.from({ length: 8 }, (_, index) => anime(index + 20)),
          topAiring: Array.from({ length: 8 }, (_, index) => anime(index + 30)),
          upcoming: Array.from({ length: 8 }, (_, index) => anime(index + 40)),
        },
        pagination: {},
      };
    });

    const { result } = renderHook(() => useHomeFeed(1, 3));

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.sections.trending).toHaveLength(3);
    expect(result.current.sections.popular).toHaveLength(3);
    expect(result.current.sections.topRated).toHaveLength(3);
    expect(result.current.sections.topAiring).toHaveLength(6);
    expect(result.current.sections.upcoming).toHaveLength(6);
    expect(result.current.error).toBeNull();
  });

  test("reports a failed home request", async () => {
    mockApiError(() => new Error("offline"));

    const { result } = renderHook(() => useHomeFeed(1, 3));

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("An unexpected error occurred");
    expect(result.current.sections.trending).toEqual([]);
  });
});

describe("useSearchResults", () => {
  test("loads, normalizes the query, and appends the next page", async () => {
    mockApi((target) => {
      const page = Number(target.searchParams.get("page"));
      expect(target.searchParams.get("q")).toBe("naruto shippuden");
      expect(target.searchParams.get("genres")).toBe("Action");
      return {
        data: [anime(page)],
        pagination: { hasNextPage: page === 1 },
      };
    });

    const { result } = renderHook(() =>
      useSearchResults(filters, "naruto+shippuden"),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.results.map((item) => item.id)).toEqual([1]);
    expect(result.current.hasNextPage).toBe(true);

    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.results).toHaveLength(2));

    expect(result.current.results.map((item) => item.id)).toEqual([1, 2]);
    expect(result.current.hasNextPage).toBe(false);
    expect(result.current.loadingMore).toBe(false);
  });

  test("keeps existing results when the next page fails", async () => {
    axios.defaults.adapter = (async (config: any) => {
      const target = targetOf(config);
      if (target.searchParams.get("page") === "1") {
        return {
          data: {
            data: [anime(1)],
            pagination: { hasNextPage: true },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      throw new Error("page failed");
    }) as any;

    const { result } = renderHook(() => useSearchResults(filters, ""));

    await waitFor(() => expect(result.current.loading).toBe(false));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.loadingMore).toBe(false));

    expect(result.current.results.map((item) => item.id)).toEqual([1]);
    expect(result.current.hasNextPage).toBe(true);
  });
});

describe("useTrendingFeed", () => {
  test("requests the selected season and year", async () => {
    mockApi((target) => {
      expect(target.pathname).toBe("/api/trending");
      expect(target.searchParams.get("season")).toBe("WINTER");
      expect(target.searchParams.get("year")).toBe("2026");
      return { data: [anime(1)], pagination: { hasNextPage: true } };
    });

    const { result } = renderHook(() =>
      useTrendingFeed({
        page: 1,
        perPage: 21,
        season: "WINTER",
        year: "2026",
      }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.animeList.map((item) => item.id)).toEqual([1]);
  });

  test("falls back to an empty list on failure", async () => {
    mockApiError(() => new Error("offline"));

    const { result } = renderHook(() =>
      useTrendingFeed({
        page: 1,
        perPage: 21,
        season: "WINTER",
        year: "2026",
      }),
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.animeList).toEqual([]);
  });
});

describe("useWatchAnime", () => {
  test("loads details and the provider episode list", async () => {
    mockApi((target) => {
      if (target.pathname === "/api/anime/42") {
        return {
          data: {
            id: 42,
            title: { english: "Frieren" },
            image: "cover.jpg",
            year: 2023,
          },
        };
      }
      expect(target.pathname).toBe("/api/anime/42/episodes");
      expect(target.searchParams.get("provider")).toBe("megaplay");
      return { data: { episodes: [{ number: 1, title: "The Journey" }] } };
    });

    const { result } = renderHook(() => useWatchAnime("42"));

    expect(result.current.animeLoading).toBe(true);
    await waitFor(() => expect(result.current.animeLoading).toBe(false));

    expect(result.current.animeInfo?.title.english).toBe("Frieren");
    expect(result.current.animeInfo?.seasonYear).toBe(2023);
    expect(result.current.episodeList).toEqual([
      { number: 1, title: "The Journey" },
    ]);
    expect(result.current.animeError).toBeNull();
  });

  test("reports a detail failure without losing episodes", async () => {
    mockApi((target) => {
      if (target.pathname === "/api/anime/42") {
        throw new Error("detail failed");
      }
      return { data: { episodes: [{ number: 1 }] } };
    });

    const { result } = renderHook(() => useWatchAnime("42"));

    await waitFor(() => expect(result.current.animeLoading).toBe(false));

    expect(result.current.animeError).toBe(
      "Failed to load anime information. Please try again later.",
    );
    expect(result.current.episodeList).toEqual([{ number: 1 }]);
  });

  test("falls back to an empty episode list on failure", async () => {
    mockApi((target) => {
      if (target.pathname === "/api/anime/42") {
        return {
          data: { id: 42, title: { english: "Frieren" } },
        };
      }
      throw new Error("episodes failed");
    });

    const { result } = renderHook(() => useWatchAnime("42"));

    await waitFor(() => expect(result.current.animeLoading).toBe(false));

    expect(result.current.animeInfo?.title.english).toBe("Frieren");
    expect(result.current.episodeList).toEqual([]);
    expect(result.current.animeError).toBeNull();
  });
});
