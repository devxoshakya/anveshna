import type { EpisodeSummary } from "@/lib/api";

export interface WatchAnime {
  id?: string | number | null;
  title?: {
    english?: string | null;
    romaji?: string | null;
    userPreferred?: string | null;
  } | null;
  image?: string | null;
  cover?: string | null;
  status?: string | null;
  totalEpisodes?: number | null;
  currentEpisode?: number | null;
  episodes?: number | null;
  [key: string]: any;
}

export type EpisodeProviders = Record<
  string,
  { servers?: Record<string, number> | null } | null
> | null;

export interface WatchEpisode {
  id: string;
  episode: number;
  number: number;
  session: string;
  title: string;
  image: string;
  description: string;
  createdAt: string;
  aired: string;
  sub: boolean;
  dub: boolean;
}

interface EpisodeInput {
  number: number;
  title?: string | null;
  image?: string | null;
  aired?: string | null;
  description?: string | null;
  providers?: EpisodeProviders;
}

export function isUnreleasedStatus(status?: string | null) {
  return ["NOT_YET_RELEASED", "UPCOMING"].includes((status || "").toUpperCase());
}

export function hasTrack(providers: EpisodeProviders, type: "sub" | "dub") {
  return ["megaplay", "anikoto"].some(
    (provider) => (providers?.[provider]?.servers?.[type] || 0) > 0,
  );
}

export function parseEpisodeNumber(value: string | null | undefined) {
  const parsed = value ? parseInt(value, 10) : 1;
  return Number.isNaN(parsed) ? 1 : parsed;
}

export function buildEpisodes({
  animeId,
  anime,
  episodeList,
}: {
  animeId: string;
  anime: WatchAnime | null;
  episodeList: EpisodeSummary[];
}): WatchEpisode[] {
  if (!anime || isUnreleasedStatus(anime.status)) return [];

  const animeTitle =
    anime.title?.english || anime.title?.romaji || "Unknown Anime";

  const buildEpisode = ({
    number,
    title,
    image,
    aired,
    description,
    providers,
  }: EpisodeInput): WatchEpisode => {
    const id = `${anime.id ?? animeId}::ep=${number}`;

    return {
      id,
      episode: number,
      number,
      session: id,
      title: title || `Episode ${number}`,
      image: image || anime.image || anime.cover || "",
      description: description || `${animeTitle} episode ${number}`,
      createdAt: aired || "",
      aired: aired || "",
      sub: hasTrack(providers ?? null, "sub"),
      dub: hasTrack(providers ?? null, "dub"),
    };
  };

  if (episodeList.length > 0) {
    return episodeList.map((episode) =>
      buildEpisode({
        number: episode.number,
        title: episode.title,
        image: episode.thumbnail,
        aired: episode.aired,
        description: episode.description,
        providers: episode.providers,
      }),
    );
  }

  const totalEpisodes =
    Number(anime.totalEpisodes || anime.currentEpisode || anime.episodes) || 0;

  return Array.from({ length: totalEpisodes }, (_, index) =>
    buildEpisode({ number: index + 1 }),
  );
}

export function resolveEpisode(
  episodes: WatchEpisode[],
  requestedNumber: number,
): { episode: WatchEpisode; number: number } | null {
  if (episodes.length === 0) return null;

  const episode =
    episodes.find((entry) => entry.episode === requestedNumber) ?? episodes[0];

  return { episode, number: episode.episode };
}
