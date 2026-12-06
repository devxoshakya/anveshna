export interface AnimeTitle {
  english?: string | null;
  romaji?: string | null;
  userPreferred?: string | null;
  native?: string | null;
}

export interface Pagination {
  page: number;
  perPage: number;
  hasNextPage: boolean;
  lastPage: number;
  total: number;
}

export interface AnimeSummary {
  id: string | number;
  title: AnimeTitle;
  image?: string | null;
  cover?: string | null;
  coverImage?: string | null;
  bannerImage?: string | null;
  color?: string | null;
  type?: string | null;
  format?: string | null;
  status?: string | null;
  description?: string | null;
  releaseDate?: string | null;
  year?: number | string | null;
  season?: string | null;
  currentEpisode?: number | null;
  totalEpisodes?: number | null;
  episodes?: number | null;
  rating?: number | null;
  score?: number | null;
  duration?: number | null;
  popularity?: number | null;
  genres?: string[] | null;
  [key: string]: any;
}

export interface HomeFeed {
  data: {
    trending: AnimeSummary[];
    popular: AnimeSummary[];
    topRated: AnimeSummary[];
    topAiring: AnimeSummary[];
    upcoming: AnimeSummary[];
  };
  pagination: Pagination;
}

export interface FeedPage<T> {
  data: T[];
  pagination: Pagination;
}

export interface AnimeRelation extends AnimeSummary {
  relationType?: string;
  recommendationRating?: number;
}

export interface AnimeDetail extends AnimeSummary {
  seasonYear?: number | null;
  averageScore?: number | null;
  studios?: string | null;
  relations?: AnimeRelation[];
  recommendations?: AnimeRelation[];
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
