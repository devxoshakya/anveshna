import { afterEach, describe, expect, test } from "bun:test";
import axios from "axios";
import {
  fetchAnimeDetail,
  fetchAnimeEpisodeList,
  fetchAnimeStreams,
  fetchHomeFeed,
  fetchPopularFeed,
  fetchSearchFeed,
  fetchTopRatedFeed,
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

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe("anime API", () => {
  test("fetches the home shelves without pagination parameters", async () => {
    let target: URL | undefined;
    mockApi((url) => {
      target = url;
      return {
        data: {
          topAiring: [expanded(1)],
          upcoming: [
            {
              ...summary(2),
              season: "WINTER",
              startDate: { year: 2027, month: 1, day: 9 },
            },
          ],
        },
      };
    });

    const home = await fetchHomeFeed();

    expect(target?.pathname).toBe("/api/home");
    expect(target?.searchParams.toString()).toBe("");
    expect(home.data.topAiring[0].currentEpisode).toBe(3);
    expect(home.data.upcoming[0].startDate?.year).toBe(2027);
  });

  test("fetches trending with view, pagination and seasonal filters", async () => {
    const calls: URL[] = [];
    mockApi((target) => {
      calls.push(target);
      return { data: [expanded(1)], pagination: pagination() };
    });

    await fetchTrendingFeed({
      view: "expanded",
      page: 3,
      perPage: 21,
      season: "WINTER",
      year: "2026",
    });
    await fetchTrendingFeed({ view: "compact", page: 1 });

    expect(calls[0].pathname).toBe("/api/trending");
    expect(calls[0].searchParams.get("view")).toBe("expanded");
    expect(calls[0].searchParams.get("page")).toBe("3");
    expect(calls[0].searchParams.get("perPage")).toBe("21");
    expect(calls[0].searchParams.get("season")).toBe("WINTER");
    expect(calls[0].searchParams.get("year")).toBe("2026");
    expect(calls[1].searchParams.get("view")).toBe("compact");
  });

  test("fetches popular and top-rated from their own endpoints", async () => {
    const calls: URL[] = [];
    mockApi((target) => {
      calls.push(target);
      return { data: [summary(1)], pagination: pagination() };
    });

    await fetchPopularFeed(2, 12);
    await fetchTopRatedFeed(1, 24);

    expect(calls[0].pathname).toBe("/api/popular");
    expect(calls[0].searchParams.get("page")).toBe("2");
    expect(calls[0].searchParams.get("perPage")).toBe("12");
    expect(calls[1].pathname).toBe("/api/top-rated");
    expect(calls[1].searchParams.get("perPage")).toBe("24");
  });

  test("builds search requests with and without filters", async () => {
    const calls: URL[] = [];
    mockApi((target) => {
      calls.push(target);
      return {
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
        pagination: pagination(),
      };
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

  test("unwraps detail payloads without legacy aliases", async () => {
    mockApi((target) => {
      expect(target.pathname).toBe("/api/anime/42");
      return {
        data: {
          ...expanded(42),
          malId: 42,
          currentEpisode: 3,
          nextAiringEpisode: {
            episode: 4,
            airingAt: 1797435000,
            timeUntilAiring: 535437,
          },
          startDate: { year: 2026, month: 10, day: 1 },
          endDate: null,
          countryOfOrigin: "JP",
          isAdult: false,
          studios: [{ name: "Madhouse" }],
          trailer: { id: "trailer" },
          siteUrl: "https://anilist.co/anime/42",
          relations: [
            {
              relationType: "PREQUEL",
              // Live relation media only carries these six fields.
              media: {
                id: 1,
                title: title(1),
                image: "image-1.jpg",
                cover: "cover-1.jpg",
                format: "TV",
                year: 2026,
              },
            },
          ],
          recommendations: [
            { rating: 9, media: summary(2) },
          ],
        },
      };
    });

    const detail = await fetchAnimeDetail("42");

    expect(detail.title.english).toBe("Anime 42");
    expect(detail.year).toBe(2026);
    expect(detail.rating).toBe(80);
    expect(detail.nextAiringEpisode?.episode).toBe(4);
    expect(detail.studios).toEqual([{ name: "Madhouse" }]);
    expect(detail.relations[0].media.id).toBe(1);
    expect(detail.recommendations[0].media.id).toBe(2);
    expect("seasonYear" in detail).toBe(false);
    expect("averageScore" in detail).toBe(false);
  });

  test("matches the live contracts: detail has no color, top airing has no season", async () => {
    mockApi((target) => {
      if (target.pathname === "/api/anime/42") {
        const { color, ...detail } = expanded(42);
        return {
          data: {
            ...detail,
            malId: 42,
            startDate: null,
            endDate: null,
            countryOfOrigin: "JP",
            isAdult: false,
            studios: [],
            trailer: null,
            siteUrl: null,
            relations: [],
            recommendations: [],
          },
        };
      }
      const { season: omitted, ...topAiring } = expanded(1);
      return { data: { topAiring: [topAiring], upcoming: [] } };
    });

    await expect(fetchAnimeDetail("42")).resolves.toMatchObject({ id: 42 });
    await expect(fetchHomeFeed()).resolves.toMatchObject({
      data: { topAiring: [{ id: 1 }] },
    });
  });

  test("rejects payloads that break the contract", async () => {
    mockApi(() => ({ data: { id: "not-a-number" } }));
    await expect(fetchAnimeDetail("1")).rejects.toThrow();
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

    mockApi(() => ({ data: { episodes: [] } }));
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
