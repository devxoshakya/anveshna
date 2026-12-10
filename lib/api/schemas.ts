import { z } from "zod";

const titleSchema = z.object({
  english: z.string().nullable(),
  romaji: z.string().nullable(),
  userPreferred: z.string().nullable(),
});

const datePartsSchema = z.object({
  year: z.number().nullable(),
  month: z.number().nullable(),
  day: z.number().nullable(),
});

const summarySchema = z.object({
  id: z.number(),
  title: titleSchema,
  image: z.string().nullable(),
  color: z.string().nullable(),
  format: z.string().nullable(),
  status: z.string().nullable(),
  year: z.number().nullable(),
  totalEpisodes: z.number().nullable(),
  rating: z.number().nullable(),
});

const trendingSchema = summarySchema.extend({
  cover: z.string().nullable(),
  description: z.string().nullable(),
  genres: z.array(z.string()),
  duration: z.number().nullable(),
  currentEpisode: z.number().nullable(),
  season: z.string().nullable(),
});

const topAiringSchema = trendingSchema.omit({ season: true });

const upcomingSchema = summarySchema.extend({
  season: z.string().nullable(),
  startDate: datePartsSchema.nullable(),
});

const searchAnimeSchema = summarySchema.extend({
  alId: z.number(),
  malId: z.number().nullable(),
  cover: z.string().nullable(),
  description: z.string().nullable(),
  genres: z.array(z.string()),
  duration: z.number().nullable(),
  currentEpisode: z.number().nullable(),
  season: z.string().nullable(),
  popularity: z.number().nullable(),
  isAdult: z.boolean(),
});

// Relation media is a trimmed summary: no color, status, totalEpisodes or rating.
const relationMediaSchema = z.object({
  id: z.number(),
  title: titleSchema,
  image: z.string().nullable(),
  cover: z.string().nullable(),
  format: z.string().nullable(),
  year: z.number().nullable(),
});

const relationSchema = z.object({
  relationType: z.string(),
  media: relationMediaSchema,
});

const recommendationSchema = z.object({
  rating: z.number(),
  media: summarySchema,
});

export const homeFeedSchema = z.object({
  data: z.object({
    topAiring: z.array(topAiringSchema),
    upcoming: z.array(upcomingSchema),
  }),
});

export const animeDetailSchema = z.object({
  // Detail responses do not include the compact `color` field.
  data: z.object({
    id: z.number(),
    malId: z.number().nullable(),
    title: titleSchema,
    image: z.string().nullable(),
    cover: z.string().nullable(),
    description: z.string().nullable(),
    genres: z.array(z.string()),
    format: z.string().nullable(),
    status: z.string().nullable(),
    rating: z.number().nullable(),
    totalEpisodes: z.number().nullable(),
    currentEpisode: z.number().nullable(),
    nextAiringEpisode: z
      .object({
        episode: z.number(),
        airingAt: z.number(),
        timeUntilAiring: z.number(),
      })
      .nullable()
      .optional(),
    duration: z.number().nullable(),
    season: z.string().nullable(),
    year: z.number().nullable(),
    startDate: datePartsSchema.nullable(),
    endDate: datePartsSchema.nullable(),
    countryOfOrigin: z.string().nullable(),
    isAdult: z.boolean(),
    studios: z.array(z.object({ name: z.string() })),
    trailer: z.object({ id: z.string().nullable() }).nullable(),
    siteUrl: z.string().nullable(),
    relations: z.array(relationSchema),
    recommendations: z.array(recommendationSchema),
  }),
});

export const episodesSchema = z.object({
  data: z.object({
    episodes: z.array(
      z.object({ number: z.number() }).catchall(z.unknown()),
    ),
  }),
});

export const paginationSchema = z.object({
  page: z.number(),
  perPage: z.number(),
  hasNextPage: z.boolean(),
  lastPage: z.number(),
  total: z.number(),
});

function paginatedSchema<T extends z.ZodTypeAny>(item: T) {
  return z.object({ data: z.array(item), pagination: paginationSchema });
}

export const compactFeedSchema = paginatedSchema(summarySchema);
export const expandedFeedSchema = paginatedSchema(trendingSchema);
export const searchFeedSchema = paginatedSchema(searchAnimeSchema);
