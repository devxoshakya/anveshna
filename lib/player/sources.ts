import type {
  AnimeStreamSource,
  AnimeStreamSubtitle,
  EpisodeStreams,
} from "@/lib/api";

export function isThumbnailTrack(track: AnimeStreamSubtitle) {
  const url = String(track?.proxyUrl || track?.url || "").toLowerCase();
  const kind = String((track as { kind?: string })?.kind || "").toLowerCase();
  const label = String(track?.label || track?.lang || "").toLowerCase();

  return (
    kind === "thumbnails" ||
    label === "thumbnails" ||
    url.includes("thumbnails") ||
    url.includes("/preview/") ||
    url.includes("%2fpreview%2f")
  );
}

export function resolveMediaUrl(value: any): string {
  return typeof value === "string" ? value : value?.url || value?.file || "";
}

export function resolveSourceUrl(source: AnimeStreamSource): string {
  return (
    source?.hlsProxyUrl ||
    source?.m3u8 ||
    resolveMediaUrl(source?.mp4ProxyUrl) ||
    resolveMediaUrl(source?.mp4) ||
    ""
  );
}

export function resolveSourceSubtitles(source: AnimeStreamSource) {
  return (source?.subtitles || [])
    .filter((track) => {
      const url = track?.proxyUrl || track?.url || "";
      if (!url) return false;

      // Megaplay exposes preview thumbnails as a VTT entry; it is not a subtitle.
      return !isThumbnailTrack(track);
    })
    .map((track) => ({
      ...track,
      file: track.proxyUrl || track.url,
      url: track.proxyUrl || track.url,
      label: track.label || track.lang,
    }));
}

export function mergeStreamResults(
  results: PromiseSettledResult<EpisodeStreams>[],
): {
  sources: AnimeStreamSource[];
  intro?: { start: number; end: number };
  outro?: { start: number; end: number };
} {
  const sources: AnimeStreamSource[] = [];
  let intro: { start: number; end: number } | undefined;
  let outro: { start: number; end: number } | undefined;

  for (const result of results) {
    if (result.status !== "fulfilled") continue;

    const data = result.value;
    const list = Array.isArray(data?.sources) ? data.sources : [];
    for (const source of list) {
      if (resolveSourceUrl(source)) sources.push(source);
    }

    if (!intro && (data?.skip?.intro || data?.intro)) {
      intro = data.skip?.intro || data.intro || undefined;
    }
    if (!outro && (data?.skip?.outro || data?.outro)) {
      outro = data.skip?.outro || data.outro || undefined;
    }
  }

  return { sources, intro, outro };
}
