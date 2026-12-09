import { afterEach, describe, expect, test } from "bun:test";
import { renderHook, waitFor } from "@testing-library/react";
import axios from "axios";
import { useHomeFeed, useHomeSection } from "@/hooks/useHomeFeed";
import { STALE_TIME } from "@/lib/query/client";
import { queryKeys } from "@/lib/query/keys";
import { createQueryWrapper } from "../utils/query";

const originalAdapter = axios.defaults.adapter;

function targetOf(config: { url?: string }) {
  const proxy = new URL(config.url ?? "/", "http://app.test");
  return new URL(proxy.searchParams.get("url") ?? "http://api.test");
}

function title(id: number) {
  return {
    english: `Anime ${id}`,
    romaji: `Anime ${id}`,
    userPreferred: `Anime ${id}`,
  };
}

function expanded(id: number) {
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
    cover: `cover-${id}.jpg`,
    description: `Description ${id}`,
    genres: ["Action"],
    duration: 24,
    currentEpisode: 3,
    season: "FALL",
  };
}

function pagination(page = 1) {
  return { page, perPage: 24, hasNextPage: true, lastPage: 4, total: 90 };
}

function homeBody() {
  return {
    data: {
      topAiring: [expanded(1)],
      upcoming: [
        {
          ...expanded(2),
          season: "WINTER",
          startDate: { year: 2027, month: 1, day: 9 },
        },
      ],
    },
  };
}

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe("query keys", () => {
  test("separate every response-affecting parameter", () => {
    expect(queryKeys.anime.home()).toEqual(["anime", "home"]);
    expect(
      queryKeys.anime.trending({
        view: "expanded",
        page: 2,
        perPage: 21,
        season: "WINTER",
        year: "2026",
      }),
    ).toEqual([
      "anime",
      "trending",
      {
        view: "expanded",
        page: 2,
        perPage: 21,
        season: "WINTER",
        year: "2026",
      },
    ]);
    expect(queryKeys.anime.popular({ page: 2, perPage: 24 })).toEqual([
      "anime",
      "popular",
      { page: 2, perPage: 24 },
    ]);
    expect(queryKeys.anime.topRated({ page: 1, perPage: 15 })).toEqual([
      "anime",
      "top-rated",
      { page: 1, perPage: 15 },
    ]);
    expect(queryKeys.anime.detail("42")).toEqual(["anime", "detail", "42"]);
    expect(queryKeys.anime.episodes("42")).toEqual([
      "anime",
      "episodes",
      "42",
    ]);
    expect(
      queryKeys.anime.stream({
        id: "42",
        episode: 3,
        provider: "megaplay",
        language: "sub",
      }),
    ).toEqual([
      "anime",
      "stream",
      { id: "42", episode: 3, provider: "megaplay", language: "sub" },
    ]);
  });

  test("sets the cache policies from the plan", () => {
    expect(STALE_TIME.home).toBe(30 * 60 * 1000);
    expect(STALE_TIME.trending).toBe(60 * 60 * 1000);
    expect(STALE_TIME.popular).toBe(6 * 60 * 60 * 1000);
    expect(STALE_TIME.topRated).toBe(6 * 60 * 60 * 1000);
    expect(STALE_TIME.detail).toBe(30 * 60 * 1000);
    expect(STALE_TIME.search).toBe(5 * 60 * 1000);
    expect(STALE_TIME.episodes).toBe(2 * 60 * 1000);
    expect(STALE_TIME.stream).toBe(10 * 60 * 1000);
  });
});

describe("React Query request management", () => {
  test("deduplicates identical home requests", async () => {
    let calls = 0;
    axios.defaults.adapter = (async (config: any) => {
      calls += 1;
      return {
        data: homeBody(),
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }) as any;

    const { wrapper } = createQueryWrapper();
    const first = renderHook(() => useHomeFeed(), { wrapper });
    const second = renderHook(() => useHomeFeed(), { wrapper });

    await waitFor(() => expect(first.result.current.loading).toBe(false));
    await waitFor(() => expect(second.result.current.loading).toBe(false));

    expect(calls).toBe(1);
    expect(first.result.current.topAiring[0].id).toBe(1);
  });

  test("forwards an AbortSignal to the API client", async () => {
    let signal: AbortSignal | undefined;
    axios.defaults.adapter = (async (config: any) => {
      signal = config.signal;
      return {
        data: homeBody(),
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }) as any;

    const { wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useHomeFeed(), { wrapper });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(signal).toBeInstanceOf(AbortSignal);
  });

  test("keeps section pagination independent", async () => {
    const calls: string[] = [];
    axios.defaults.adapter = (async (config: any) => {
      const target = targetOf(config);
      calls.push(
        `${target.pathname}?${target.searchParams.get("page") ?? "1"}`,
      );
      return {
        data: {
          data: [expanded(Number(target.searchParams.get("page")))],
          pagination: pagination(Number(target.searchParams.get("page"))),
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }) as any;

    const { wrapper } = createQueryWrapper();
    const trending = renderHook(
      ({ page }) => useHomeSection("TRENDING", page, 24),
      { wrapper, initialProps: { page: 1 } },
    );
    const popular = renderHook(
      ({ page }) => useHomeSection("POPULAR", page, 24),
      { wrapper, initialProps: { page: 1 } },
    );

    await waitFor(() => expect(trending.result.current.loading).toBe(false));
    await waitFor(() => expect(popular.result.current.loading).toBe(false));
    expect(calls).toEqual(["/api/trending?1", "/api/popular?1"]);

    trending.rerender({ page: 2 });
    await waitFor(() =>
      expect(trending.result.current.anime[0]?.id).toBe(2),
    );

    expect(calls).toEqual([
      "/api/trending?1",
      "/api/popular?1",
      "/api/trending?2",
    ]);
    expect(popular.result.current.anime[0]?.id).toBe(1);
  });

  test("keeps the previous page while the next page is in flight", async () => {
    let release: (() => void) | undefined;
    axios.defaults.adapter = (async (config: any) => {
      const target = targetOf(config);
      const page = Number(target.searchParams.get("page"));
      if (page === 2) {
        await new Promise<void>((resolve) => {
          release = resolve;
        });
      }
      return {
        data: {
          data: [expanded(page)],
          pagination: pagination(page),
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
      };
    }) as any;

    const { wrapper } = createQueryWrapper();
    const { result, rerender } = renderHook(
      ({ page }) => useHomeSection("TRENDING", page, 24),
      { wrapper, initialProps: { page: 1 } },
    );

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.anime[0]?.id).toBe(1);

    rerender({ page: 2 });
    expect(result.current.anime[0]?.id).toBe(1);
    expect(result.current.loading).toBe(false);

    release?.();
    await waitFor(() => expect(result.current.anime[0]?.id).toBe(2));
  });
});
