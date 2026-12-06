import { describe, expect, test } from "bun:test";
import {
  buildEpisodes,
  hasTrack,
  isUnreleasedStatus,
  parseEpisodeNumber,
  resolveEpisode,
} from "@/lib/watch/session";

const providers = {
  megaplay: { servers: { sub: 2, dub: 0 } },
  anikoto: { servers: { sub: 0, dub: 1 } },
};

describe("watch session", () => {
  test("reads provider tracks", () => {
    expect(hasTrack(providers, "sub")).toBe(true);
    expect(hasTrack(providers, "dub")).toBe(true);
    expect(hasTrack(null, "sub")).toBe(false);
    expect(hasTrack({}, "dub")).toBe(false);
  });

  test("parses episode numbers with a safe default", () => {
    expect(parseEpisodeNumber("12")).toBe(12);
    expect(parseEpisodeNumber("0")).toBe(0);
    expect(parseEpisodeNumber(null)).toBe(1);
    expect(parseEpisodeNumber("not-a-number")).toBe(1);
  });

  test("recognises unreleased statuses", () => {
    expect(isUnreleasedStatus("UPCOMING")).toBe(true);
    expect(isUnreleasedStatus("not_yet_released")).toBe(true);
    expect(isUnreleasedStatus("RELEASING")).toBe(false);
    expect(isUnreleasedStatus(null)).toBe(false);
  });

  test("builds episodes from the provider list", () => {
    const episodes = buildEpisodes({
      animeId: "42",
      anime: {
        id: 42,
        title: { english: "Example" },
        image: "cover.jpg",
        totalEpisodes: 12,
        status: "RELEASING",
      },
      episodeList: [
        {
          number: 1,
          title: null,
          thumbnail: "ep1.jpg",
          aired: "2026-01-01",
          providers,
        },
      ],
    });

    expect(episodes).toHaveLength(1);
    expect(episodes[0]).toMatchObject({
      id: "42::ep=1",
      title: "Episode 1",
      image: "ep1.jpg",
      sub: true,
      dub: true,
      aired: "2026-01-01",
    });
  });

  test("falls back to the announced episode count", () => {
    const episodes = buildEpisodes({
      animeId: "7",
      anime: {
        id: "7",
        title: { romaji: "Fallback" },
        image: "cover.jpg",
        totalEpisodes: 3,
        status: "FINISHED",
      },
      episodeList: [],
    });

    expect(episodes.map((episode) => episode.number)).toEqual([1, 2, 3]);
    expect(episodes[0].description).toBe("Fallback episode 1");
  });

  test("skips unreleased anime", () => {
    const episodes = buildEpisodes({
      animeId: "1",
      anime: { status: "UPCOMING", totalEpisodes: 12 },
      episodeList: [],
    });

    expect(episodes).toEqual([]);
  });

  test("resolves the requested episode or falls back to the first", () => {
    const episodes = buildEpisodes({
      animeId: "1",
      anime: { title: { romaji: "Test" }, totalEpisodes: 2, status: "FINISHED" },
      episodeList: [],
    });

    expect(resolveEpisode(episodes, 2)?.number).toBe(2);
    expect(resolveEpisode(episodes, 99)?.number).toBe(1);
    expect(resolveEpisode([], 1)).toBeNull();
  });
});
