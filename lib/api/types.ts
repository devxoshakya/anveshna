export interface AnimeTitle {
  english: string | null;
  romaji: string | null;
  userPreferred: string | null;
  native?: string | null;
}

export interface DateParts {
  year: number | null;
  month: number | null;
  day: number | null;
}

/** Compact shape returned by /trending?view=compact, /popular and /top-rated. */
export interface AnimeSummary {
  id: number;
  title: AnimeTitle;
  image: string | null;
  color: string | null;
  format: string | null;
  status: string | null;
  year: number | null;
  totalEpisodes: number | null;
  rating: number | null;
}

/** Expanded trending entries add artwork, copy and airing progress. */
export interface TrendingAnime extends AnimeSummary {
  cover: string | null;
  description: string | null;
  genres: string[];
  duration: number | null;
  currentEpisode: number | null;
  season: string | null;
}

export type TopAiringAnime = Omit<TrendingAnime, "season">;

/** Upcoming entries add the scheduled season and start date. */
export interface UpcomingAnime extends AnimeSummary {
  season: string | null;
  startDate: DateParts | null;
}

export interface Pagination {
  page: number;
  perPage: number;
  hasNextPage: boolean;
  lastPage: number;
  total: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: Pagination;
}

export interface HomeFeed {
  data: {
    topAiring: TopAiringAnime[];
    upcoming: UpcomingAnime[];
  };
}

/** Search results carry the compact shape plus fields used by the result cards. */
export interface SearchAnime extends AnimeSummary {
  alId: number;
  malId: number | null;
  cover: string | null;
  description: string | null;
  genres: string[];
  duration: number | null;
  currentEpisode: number | null;
  season: string | null;
  popularity: number | null;
  isAdult: boolean;
}

/** Relation entries carry a trimmed summary: no color, status, episode count or rating. */
export interface RelationMedia {
  id: number;
  title: AnimeTitle;
  image: string | null;
  cover: string | null;
  format: string | null;
  year: number | null;
}

export interface AnimeRelation {
  relationType: string;
  media: RelationMedia;
}

export interface AnimeRecommendation {
  rating: number;
  media: AnimeSummary;
}

export interface AnimeDetail {
  id: number;
  malId: number | null;
  title: AnimeTitle;
  image: string | null;
  cover: string | null;
  description: string | null;
  genres: string[];
  format: string | null;
  status: string | null;
  rating: number | null;
  totalEpisodes: number | null;
  currentEpisode: number | null;
  nextAiringEpisode?: {
    episode: number;
    airingAt: number;
    timeUntilAiring: number;
  } | null;
  duration: number | null;
  season: string | null;
  year: number | null;
  startDate: DateParts | null;
  endDate: DateParts | null;
  countryOfOrigin: string | null;
  isAdult: boolean;
  studios: { name: string }[];
  trailer: { id: string | null } | null;
  siteUrl: string | null;
  relations: AnimeRelation[];
  recommendations: AnimeRecommendation[];
}

export interface EpisodeSummary {
  number: number;
  title?: string | null;
  image?: string | null;
  thumbnail?: string | null;
  aired?: string | null;
  description?: string | null;
  providers?: Record<
    string,
    { servers?: Record<string, number> | null } | null
  > | null;
  [key: string]: any;
}

export interface AnimeStreamSubtitle {
  lang?: string;
  label?: string;
  url?: string;
  proxyUrl?: string;
  default?: boolean;
}

export interface AnimeStreamSource {
  provider?: string;
  server?: string;
  type?: string;
  playbackMode?: string;
  embedUrl?: string;
  m3u8?: string | null;
  hlsProxyUrl?: string | null;
  mp4?: string | null;
  mp4ProxyUrl?: string | null;
  referer?: string;
  subtitles?: AnimeStreamSubtitle[];
  [key: string]: any;
}

export interface SkipInterval {
  start: number;
  end: number;
}

export interface EpisodeStreams {
  sources?: AnimeStreamSource[];
  skip?: { intro?: SkipInterval; outro?: SkipInterval } | null;
  intro?: SkipInterval | null;
  outro?: SkipInterval | null;
  [key: string]: any;
}
