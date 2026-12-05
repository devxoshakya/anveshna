import React, { useEffect, useState, type ReactNode } from 'react';
import { ListVideo, X } from 'lucide-react';
import { SiMyanimelist, SiAnilist } from 'react-icons/si';
import { Seasons } from './Seasons';
import { cn } from '@/lib/utils';

const removeHtmlTags = (description?: string | null) =>
  (description || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s*\(Source:[^)]*\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

const formatDate = (value?: string | null) => {
  if (!value) return '—';

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
};

const capitalize = (value?: string | null) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : '';

const statusLabel = (status?: string | null) => {
  switch ((status || '').toUpperCase()) {
    case 'FINISHED':
    case 'COMPLETED':
      return 'Finished';
    case 'RELEASING':
    case 'ONGOING':
      return 'Airing';
    case 'NOT_YET_RELEASED':
    case 'UPCOMING':
      return 'Not Yet Released';
    default:
      return status || 'Unknown';
  }
};

const studioLabel = (studios: unknown) => {
  if (Array.isArray(studios)) {
    return (
      studios
        .map((studio: any) => studio?.name)
        .filter(Boolean)
        .join(', ') || 'Unknown'
    );
  }
  return typeof studios === 'string' && studios ? studios : 'Unknown';
};

interface MetaItem {
  label: string;
  value: ReactNode;
  mobileHidden?: boolean;
}

function MetaRow({ item }: { item: MetaItem }) {
  return (
    <div
      className={cn(
        'flex items-baseline gap-2 text-xs sm:text-[13px]',
        item.mobileHidden && 'hidden md:flex',
      )}
    >
      <dt className="shrink-0 text-muted-foreground">{item.label}:</dt>
      <dd className="min-w-0 font-bold text-foreground">{item.value}</dd>
    </div>
  );
}

export const WatchAnimeData: React.FC<{ animeData: any }> = ({
  animeData,
}) => {
  const [showTrailer, setShowTrailer] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [animeData.id]);

  useEffect(() => {
    if (!showTrailer) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowTrailer(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showTrailer]);

  const title =
    animeData.title?.english ||
    animeData.title?.romaji ||
    animeData.title?.userPreferred ||
    'Untitled';
  const romaji =
    animeData.title?.romaji &&
    animeData.title.romaji !== title &&
    animeData.title.romaji;
  const description = removeHtmlTags(animeData.description);
  const genres: string[] = Array.isArray(animeData.genres)
    ? animeData.genres
    : [];
  const rating = animeData.averageScore ?? animeData.rating ?? animeData.score;
  const episodes =
    animeData.totalEpisodes ??
    animeData.episodes ??
    animeData.episodesList?.length;
  const unreleased = ['NOT_YET_RELEASED', 'UPCOMING'].includes(
    (animeData.status || '').toUpperCase(),
  );
  const season = unreleased
    ? null
    : animeData.season
      ? `${capitalize(animeData.season)} ${animeData.seasonYear || animeData.year || ''}`.trim()
      : animeData.seasonYear
        ? String(animeData.seasonYear)
        : null;
  const hasTrailer = Boolean(animeData.trailer?.id);
  const relations = (animeData.relations || []).filter((relation: any) =>
    ['PREQUEL', 'SEQUEL'].includes(
      (relation?.relationType || '').toUpperCase(),
    ),
  );

  const leftMeta: MetaItem[] = [
    { label: 'Format', value: animeData.format || '—' },
    { label: 'Status', value: statusLabel(animeData.status) },
    { label: 'Episodes', value: episodes || '—' },
    {
      label: 'Rating',
      value: rating ? (
        <span>
          <span className="text-amber-400">{rating}</span>
          <span className="text-[10px] font-normal text-muted-foreground">
            {' '}
            /100
          </span>
        </span>
      ) : (
        '—'
      ),
    },
    ...(animeData.duration
      ? [
          {
            label: 'Duration',
            value: `${animeData.duration} min`,
            mobileHidden: true,
          },
        ]
      : []),
    ...(season
      ? [{ label: 'Season', value: season, mobileHidden: true }]
      : []),
  ];

  const rightMeta: MetaItem[] = [
    { label: 'Start Date', value: formatDate(animeData.startDate) },
    { label: 'End Date', value: formatDate(animeData.endDate) },
    { label: 'Country', value: animeData.countryOfOrigin || 'Unknown' },
    { label: 'Adult', value: animeData.isAdult ? 'Yes' : 'No' },
    { label: 'Studios', value: studioLabel(animeData.studios) },
  ];

  const anilistUrl =
    animeData.siteUrl || `https://anilist.co/anime/${animeData.id}`;
  const malUrl = animeData.malId
    ? `https://myanimelist.net/anime/${animeData.malId}`
    : null;

  const descriptionBlock = description ? (
    <>
      <p
        className={cn(
          'rounded-md border border-border/70 bg-muted/20 p-3 text-xs leading-relaxed text-muted-foreground',
          !expanded && 'line-clamp-[8] md:line-clamp-3',
        )}
      >
        {description}
      </p>
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
        aria-label={expanded ? 'Show less' : 'Show more'}
        className="mt-2 flex h-7 w-full items-center justify-center rounded-md border border-border/70 bg-muted/20 text-muted-foreground transition-colors hover:bg-accent"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={cn(
            'h-4 w-4 transition-transform',
            expanded && 'rotate-180',
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </>
  ) : null;

  return (
    <>
      <div className="mb-4 rounded-xl border bg-card p-3 md:p-4">
        <div className="flex gap-x-3 md:gap-x-5">
          <div className="flex w-[8.75rem] shrink-0 flex-col gap-2 md:w-[10.3rem]">
            <img
              src={animeData.image}
              alt={`${title} cover`}
              loading="lazy"
              className="aspect-[165/232] w-full rounded-lg object-cover"
            />
            {hasTrailer ? (
              <button
                type="button"
                onClick={() => setShowTrailer(true)}
                className="flex h-9 w-full items-center justify-center rounded-md border bg-muted/40 text-xs font-extrabold uppercase transition-colors hover:bg-accent"
              >
                Trailer
              </button>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <a
                href={anilistUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open on AniList"
                className="flex h-10 items-center justify-center rounded-md border bg-muted/40 transition-colors hover:bg-accent"
              >
                <SiAnilist className="h-6 w-6" />
              </a>
              {malUrl ? (
                <a
                  href={malUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open on MyAnimeList"
                  className="flex h-10 items-center justify-center rounded-md border bg-muted/40 transition-colors hover:bg-accent"
                >
                  <SiMyanimelist className="h-6 w-6" />
                </a>
              ) : null}
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="text-xl font-extrabold leading-tight sm:text-2xl md:text-[28px]">
              {title}
            </h1>
            {romaji ? (
              <p className="mt-0.5 text-xs italic text-muted-foreground sm:text-sm">
                {romaji}
              </p>
            ) : null}
            {genres.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full bg-[#f5a623] px-2.5 py-0.5 text-[11px] font-bold text-black"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            ) : null}

            {descriptionBlock ? (
              <div className="order-3 mt-3 hidden md:block">
                {descriptionBlock}
              </div>
            ) : null}

            <dl className="order-2 mt-3 grid grid-cols-1 gap-x-12 gap-y-1.5 md:order-4 md:grid-cols-2">
              <div className="space-y-1.5">
                {leftMeta.map((item) => (
                  <MetaRow key={item.label} item={item} />
                ))}
              </div>
              <div className="space-y-1.5">
                {rightMeta.map((item) => (
                  <MetaRow key={item.label} item={item} />
                ))}
              </div>
            </dl>
          </div>
        </div>

        {descriptionBlock ? (
          <div className="mt-3 md:hidden">{descriptionBlock}</div>
        ) : null}
      </div>

      {showTrailer && hasTrailer ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={() => setShowTrailer(false)}
        >
          <div
            className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-lg bg-black"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close trailer"
              onClick={() => setShowTrailer(false)}
              className="absolute right-2 top-2 z-10 rounded-full bg-black/70 p-1.5 text-white transition-colors hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${animeData.trailer.id}`}
              title={`${title} trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      ) : null}

      {relations.length > 0 ? (
        <section className="mb-6">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold uppercase">
            <ListVideo className="h-5 w-5" />
            Seasons
          </h2>
          <Seasons relations={relations} current={animeData} />
        </section>
      ) : null}
    </>
  );
};
