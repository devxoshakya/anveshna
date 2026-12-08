import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import axios from "axios";
import {
  fetchAnimeDetail,
  fetchAnimeEpisodeList,
  fetchAnimeStreams,
  fetchHomeFeed,
  fetchSearchFeed,
  fetchTrendingFeed,
} from "@/lib/api/anime";

const originalAdapter = axios.defaults.adapter;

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

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe("anime API", () => {
  test("builds home and trending feed requests", async () => {
    const calls: URL[] = [];
    mockApi((target) => {
      calls.push(target);
      return { data: [], pagination: {} };
    });

    await fetchHomeFeed(2, 10);
    await fetchTrendingFeed(3, 5, "WINTER", "2026");
    await fetchTrendingFeed();

    expect(calls[0].pathname).toBe("/api/home");
    expect(calls[0].searchParams.get("page")).toBe("2");
    expect(calls[0].searchParams.get("perPage")).toBe("10");

    expect(calls[1].pathname).toBe("/api/trending");
    expect(calls[1].searchParams.get("page")).toBe("3");
    expect(calls[1].searchParams.get("perPage")).toBe("5");
    expect(calls[1].searchParams.get("season")).toBe("WINTER");
    expect(calls[1].searchParams.get("year")).toBe("2026");

    expect(calls[2].searchParams.get("page")).toBe("1");
    expect(calls[2].searchParams.get("perPage")).toBe("21");
    expect(calls[2].searchParams.get("season")).toBeNull();
  });

  test("builds search requests with and without filters", async () => {
    const calls: URL[] = [];
    mockApi((target) => {
      calls.push(target);
      return { data: [], pagination: {} };
    });

    await fetchSearchFeed({
      q: "naruto",
      page: 2,
      perPage: 5,
      genres: ["Action", "Comedy"],
      season: "WINTER",
      year: "2026",
      format: "TV",
      status: "FINISHED",
      sort: "POPULARITY_DESC",
    });
    await fetchSearchFeed();

    expect(calls[0].searchParams.get("q")).toBe("naruto");
    expect(calls[0].searchParams.get("page")).toBe("2");
    expect(calls[0].searchParams.get("perPage")).toBe("5");
    expect(calls[0].searchParams.get("genres")).toBe("Action,Comedy");
    expect(calls[0].searchParams.get("season")).toBe("WINTER");
    expect(calls[0].searchParams.get("year")).toBe("2026");
    expect(calls[0].searchParams.get("format")).toBe("TV");
    expect(calls[0].searchParams.get("status")).toBe("FINISHED");
    expect(calls[0].searchParams.get("sort")).toBe("POPULARITY_DESC");

    expect(calls[1].searchParams.get("page")).toBe("1");
    expect(calls[1].searchParams.get("perPage")).toBe("17");
    expect(calls[1].searchParams.get("genres")).toBeNull();
  });

  test("normalizes detail fields, relations, and recommendations", async () => {
    mockApi((target) => {
      expect(target.pathname).toBe("/api/anime/42");
      return {
        data: {
          id: 42,
          title: { english: "Frieren" },
          year: 2023,
          rating: 88,
          studios: [{ name: "Madhouse" }, {}],
          relations: [
            {
              relationType: "PREQUEL",
              media: { id: 1, title: { english: "Prequel" } },
            },
            { relationType: "SEQUEL" },
          ],
          recommendations: [
            { rating: 9, media: { id: 2, title: { english: "Recommended" } } },
            { id: 3 },
          ],
        },
      };
    });

    const detail = await fetchAnimeDetail("42");

    expect(detail.title.english).toBe("Frieren");
    expect(detail.seasonYear).toBe(2023);
    expect(detail.averageScore).toBe(88);
    expect(detail.studios).toBe("Madhouse");
    expect(detail.relations).toEqual([
      { id: 1, title: { english: "Prequel" }, relationType: "PREQUEL" },
      { relationType: "SEQUEL" },
    ] as any);
    expect(detail.recommendations).toEqual([
      { id: 2, title: { english: "Recommended" }, recommendationRating: 9 },
      { id: 3 },
    ] as any);
  });

  test("returns primitive detail payloads unchanged", async () => {
    mockApi(() => null);
    await expect(fetchAnimeDetail("1")).resolves.toBeNull();
  });

  test("loads episodes and defaults to an empty list", async () => {
    mockApi((target) => {
      expect(target.pathname).toBe("/api/anime/42/episodes");
      expect(target.searchParams.get("provider")).toBe("megaplay");
      expect(target.searchParams.get("probe")).toBe("false");
      return { data: { episodes: [{ number: 1 }] } };
    });

    await expect(fetchAnimeEpisodeList("42")).resolves.toEqual([
      { number: 1 },
    ]);

    mockApi(() => ({}));
    await expect(fetchAnimeEpisodeList("43")).resolves.toEqual([]);
  });

  test("loads streams with defaults and custom options", async () => {
    const calls: URL[] = [];
    mockApi((target) => {
      calls.push(target);
      return { data: { sources: ["one"] } };
    });

    await expect(fetchAnimeStreams("42", 3)).resolves.toEqual({
      sources: ["one"],
    } as any);
    await expect(
      fetchAnimeStreams("42", "4", { provider: "other", type: "dub" }),
    ).resolves.toEqual({ sources: ["one"] } as any);

    expect(calls[0].pathname).toBe("/api/anime/42/episodes/3/streams");
    expect(calls[0].searchParams.get("provider")).toBe("megaplay");
    expect(calls[0].searchParams.get("type")).toBe("sub");
    expect(calls[1].pathname).toBe("/api/anime/42/episodes/4/streams");
    expect(calls[1].searchParams.get("provider")).toBe("other");
    expect(calls[1].searchParams.get("type")).toBe("dub");
  });
});
