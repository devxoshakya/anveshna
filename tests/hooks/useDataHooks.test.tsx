import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "../utils/query";
import axios from "axios";
import { useHomeFeed, useHomeSection } from "@/hooks/useHomeFeed";
import { useSearchResults } from "@/hooks/useSearchResults";
import type { SearchFiltersState } from "@/hooks/useSearchState";
import { useTrendingFeed } from "@/hooks/useTrendingFeed";
import { useWatchAnime } from "@/hooks/useWatchAnime";
import { anyOption, sortOptions } from "@/hooks/useFilters";

const originalAdapter = axios.defaults.adapter;
let wrapper: ReturnType<typeof createQueryWrapper>["wrapper"];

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

function title(id: number) {
  return {
    english: `Anime ${id}`,
    romaji: `Anime ${id}`,
    userPreferred: `Anime ${id}`,
  };
}

function summary(id: number) {
  return {
    id,
    title: title(id),
    image: `image-${id}.jpg`,
    color: "#fff",
    format: "TV",
    status: "RELEASING",
    year: 2026,
    totalEpisodes: 12,
    rating: 80,
  };
}

function expanded(id: number) {
  return {
    ...summary(id),
    cover: `cover-${id}.jpg`,
    description: `Description ${id}`,
    genres: ["Action"],
    duration: 24,
    currentEpisode: 3,
    season: "FALL",
  };
}

function pagination(page = 1, hasNextPage = true) {
  return { page, perPage: 24, hasNextPage, lastPage: 4, total: 90 };
}

function detail(id: number) {
  return {
    ...expanded(id),
    malId: id,
    startDate: { year: 2026, month: 10, day: 1 },
    endDate: null,
    countryOfOrigin: "JP",
    isAdult: false,
    studios: [{ name: "Madhouse" }],
    trailer: null,
    siteUrl: "https://anilist.co/anime/42",
    relations: [],
    recommendations: [],
  };
}

beforeEach(() => {
  wrapper = createQueryWrapper().wrapper;
});

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe("useHomeFeed", () => {
  test("loads the carousel and sidebar shelves from /api/home", async () => {
    mockApi((target) => {
      expect(target.pathname).toBe("/api/home");
      expect(target.searchParams.toString()).toBe("");
      return {
        data: {
          topAiring: Array.from({ length: 6 }, (_, index) =>
            expanded(index + 1),
          ),
          upcoming: Array.from({ length: 6 }, (_, index) => ({
            ...summary(index + 10),
            season: "WINTER",
            startDate: { year: 2027, month: 1, day: 9 },
          })),
        },
      };
    });

    const { result } = renderHook(() => useHomeFeed(), { wrapper });

    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.topAiring).toHaveLength(6);
    expect(result.current.upcoming).toHaveLength(6);
    expect(result.current.error).toBeNull();
  });

  test("reports a failed home request", async () => {
    mockApiError(() => new Error("offline"));

    const { result } = renderHook(() => useHomeFeed(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("An unexpected error occurred");
    expect(result.current.topAiring).toEqual([]);
  });
});

describe("useHomeSection", () => {
  test("uses the endpoint that belongs to the active tab", async () => {
    const calls: string[] = [];
    mockApi((target) => {
      calls.push(target.pathname);
      return { data: [summary(1)], pagination: pagination() };
    });

    const trending = renderHook(() =>
      useHomeSection("TRENDING", 1, 24),
    { wrapper });
    await waitFor(() => expect(trending.result.current.loading).toBe(false));

    const popular = renderHook(() => useHomeSection("POPULAR", 1, 24), { wrapper });
    await waitFor(() => expect(popular.result.current.loading).toBe(false));

    const topRated = renderHook(() =>
      useHomeSection("TOP RATED", 1, 24),
    { wrapper });
    await waitFor(() => expect(topRated.result.current.loading).toBe(false));

    expect(calls).toContain("/api/trending");
    expect(calls).toContain("/api/popular");
    expect(calls).toContain("/api/top-rated");
    expect(trending.result.current.pagination?.lastPage).toBe(4);
  });
});

describe("useSearchResults", () => {
  test("loads, normalizes the query, and appends the next page", async () => {
    mockApi((target) => {
      const page = Number(target.searchParams.get("page"));
      expect(target.searchParams.get("q")).toBe("naruto shippuden");
      expect(target.searchParams.get("genres")).toBe("Action");
      return {
        data: [
          {
            ...summary(page),
            alId: page,
            malId: page,
            cover: `cover-${page}.jpg`,
            description: "Description",
            genres: ["Action"],
            duration: 24,
            currentEpisode: 3,
            season: "FALL",
            popularity: 10,
            isAdult: false,
          },
        ],
        pagination: { ...pagination(page), hasNextPage: page === 1 },
      };
    });

    const { result } = renderHook(() =>
      useSearchResults(filters, "naruto+shippuden"),
      { wrapper },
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
            data: [
              {
                ...summary(1),
                alId: 1,
                malId: 1,
                cover: "cover.jpg",
                description: "Description",
                genres: ["Action"],
                duration: 24,
                currentEpisode: 3,
                season: "FALL",
                popularity: 10,
                isAdult: false,
              },
            ],
            pagination: { ...pagination(), hasNextPage: true },
          },
          status: 200,
          statusText: "OK",
          headers: {},
          config,
        };
      }
      throw new Error("page failed");
    }) as any;

    const { result } = renderHook(() => useSearchResults(filters, ""), { wrapper });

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
      expect(target.searchParams.get("view")).toBe("expanded");
      expect(target.searchParams.get("season")).toBe("WINTER");
      expect(target.searchParams.get("year")).toBe("2026");
      return { data: [expanded(1)], pagination: pagination() };
    });

    const { result } = renderHook(() =>
      useTrendingFeed({
        page: 1,
        perPage: 21,
        season: "WINTER",
        year: "2026",
      }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.animeList.map((item) => item.id)).toEqual([1]);
    expect(result.current.pagination?.hasNextPage).toBe(true);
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
      { wrapper },
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.animeList).toEqual([]);
  });
});

describe("useWatchAnime", () => {
  test("loads details and the provider episode list", async () => {
    mockApi((target) => {
      if (target.pathname === "/api/anime/42") {
        return { data: detail(42) };
      }
      expect(target.pathname).toBe("/api/anime/42/episodes");
      expect(target.searchParams.get("provider")).toBe("megaplay");
      return { data: { episodes: [{ number: 1, title: "The Journey" }] } };
    });

    const { result } = renderHook(() => useWatchAnime("42"), { wrapper });

    expect(result.current.animeLoading).toBe(true);
    await waitFor(() => expect(result.current.animeLoading).toBe(false));

    expect(result.current.animeInfo?.title.english).toBe("Anime 42");
    expect(result.current.animeInfo?.studios).toEqual([{ name: "Madhouse" }]);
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

    const { result } = renderHook(() => useWatchAnime("42"), { wrapper });

    await waitFor(() => expect(result.current.animeLoading).toBe(false));

    expect(result.current.animeError).toBe(
      "Failed to load anime information. Please try again later.",
    );
    expect(result.current.episodeList).toEqual([{ number: 1 }]);
  });

  test("falls back to an empty episode list on failure", async () => {
    mockApi((target) => {
      if (target.pathname === "/api/anime/42") {
        return { data: detail(42) };
      }
      throw new Error("episodes failed");
    });

    const { result } = renderHook(() => useWatchAnime("42"), { wrapper });

    await waitFor(() => expect(result.current.animeLoading).toBe(false));

    expect(result.current.animeInfo?.title.english).toBe("Anime 42");
    expect(result.current.episodeList).toEqual([]);
    expect(result.current.animeError).toBeNull();
  });
});
