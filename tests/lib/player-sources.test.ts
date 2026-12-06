import { describe, expect, test } from "bun:test";
import type { EpisodeStreams } from "@/lib/api";
import {
  isThumbnailTrack,
  mergeStreamResults,
  resolveSourceSubtitles,
  resolveSourceUrl,
} from "@/lib/player/sources";

describe("player sources", () => {
  test("prefers proxy and HLS URLs", () => {
    expect(resolveSourceUrl({ hlsProxyUrl: "proxy", m3u8: "raw" })).toBe("proxy");
    expect(resolveSourceUrl({ m3u8: "raw", mp4: "mp4" })).toBe("raw");
    expect(resolveSourceUrl({ mp4ProxyUrl: { url: "mp4-proxy" } } as any)).toBe(
      "mp4-proxy",
    );
    expect(resolveSourceUrl({ mp4: { file: "mp4-file" } } as any)).toBe(
      "mp4-file",
    );
    expect(resolveSourceUrl({ embedUrl: "iframe" })).toBe("");
  });

  test("detects thumbnail tracks", () => {
    expect(isThumbnailTrack({ label: "thumbnails" })).toBe(true);
    expect(isThumbnailTrack({ url: "https://x/preview/a.webp" })).toBe(true);
    expect(isThumbnailTrack({ url: "https://x/sub.vtt" })).toBe(false);
  });

  test("filters empty and thumbnail subtitles", () => {
    const subtitles = resolveSourceSubtitles({
      subtitles: [
        { lang: "en", url: "en.vtt" },
        { lang: "thumbnails", url: "thumb.vtt" },
        { lang: "es" },
        { lang: "pt", proxyUrl: "pt-proxy.vtt" },
      ],
    });

    expect(subtitles).toHaveLength(2);
    expect(subtitles[0]).toMatchObject({
      file: "en.vtt",
      url: "en.vtt",
      label: "en",
    });
    expect(subtitles[1]).toMatchObject({
      file: "pt-proxy.vtt",
      label: "pt",
    });
  });

  test("merges playable results and keeps the first skip times", () => {
    const results: PromiseSettledResult<EpisodeStreams>[] = [
      {
        status: "fulfilled",
        value: {
          sources: [{ m3u8: "a" }, { embedUrl: "not-playable" }],
          skip: { intro: { start: 1, end: 2 } },
        },
      },
      {
        status: "fulfilled",
        value: {
          sources: [{ mp4: "b" }],
          skip: { intro: { start: 9, end: 10 }, outro: { start: 20, end: 21 } },
        },
      },
      { status: "rejected", reason: new Error("offline") },
    ];

    const merged = mergeStreamResults(results);

    expect(merged.sources.map((source) => source.m3u8 || source.mp4)).toEqual([
      "a",
      "b",
    ]);
    expect(merged.intro).toEqual({ start: 1, end: 2 });
    expect(merged.outro).toEqual({ start: 20, end: 21 });
  });
});
