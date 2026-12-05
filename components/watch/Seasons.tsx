import React from 'react';
import Link from 'next/link';
import { cn, getMediaHref } from '@/lib/utils';

const titleOf = (relation: any) =>
  relation.title?.english ||
  relation.title?.romaji ||
  relation.title?.userPreferred ||
  'Untitled';

const formatOf = (relation: any) =>
  (relation.format || relation.type || '').toUpperCase();

const isMovie = (relation: any) =>
  formatOf(relation) === 'MOVIE' || /\bmovie\b/i.test(titleOf(relation));

const formatLabel = (relation: any) => {
  switch (formatOf(relation)) {
    case 'TV_SHORT':
      return 'TV Short';
    case 'OVA':
      return 'OVA';
    case 'ONA':
      return 'ONA';
    case 'SPECIAL':
      return 'Special';
    default:
      return 'TV';
  }
};

const labelOf = (relation: any, isCurrent: boolean) => {
  const seasonMatch = titleOf(relation).match(/season\s+(\d+)/i);
  if (seasonMatch) return `Season ${seasonMatch[1]}`;
  if (isMovie(relation)) return 'Movie';
  if (isCurrent) return formatLabel(relation);

  const type = (relation.relationType || '').toUpperCase();
  if (type === 'PREQUEL') return 'Previous';
  if (type === 'SEQUEL') return 'Next';

  return formatLabel(relation);
};

const coverOf = (relation: any) => relation.cover || relation.image;

const yearOf = (relation: any) =>
  relation.year || relation.releaseDate?.slice(0, 4);

const orderOf = (relation: any) => {
  const type = (relation.relationType || '').toUpperCase();
  if (relation.isCurrent) return 1;
  if (type === 'PREQUEL') return 0;
  if (type === 'SEQUEL') return 2;
  return 1;
};

const directionOf = (relation: any) => {
  const type = (relation.relationType || '').toUpperCase();
  if (type === 'PREQUEL') return 'Previous';
  if (type === 'SEQUEL') return 'Next';
  return null;
};

export const Seasons: React.FC<{
  relations: any[];
  current?: any;
}> = ({ relations, current }) => {
  const items = [...relations];

  if (
    current?.id &&
    !items.some((relation) => String(relation.id) === String(current.id))
  ) {
    items.push({ ...current, isCurrent: true });
  }

  const sorted = items.sort((a, b) => {
    const yearA = Number(yearOf(a)) || 0;
    const yearB = Number(yearOf(b)) || 0;
    if (yearA !== yearB) return yearA - yearB;
    return orderOf(a) - orderOf(b);
  });

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
      {sorted.map((relation, index) => {
        const title = titleOf(relation);
        const year = yearOf(relation);
        const isCurrent =
          Boolean(relation.isCurrent) ||
          String(relation.id) === String(current?.id);
        const href = getMediaHref(relation);
        const isExternal = href.startsWith('http');
        const direction = isCurrent ? 'Current' : directionOf(relation);
        const isLastOdd =
          sorted.length % 2 === 1 && index === sorted.length - 1;

        return (
          <Link
            key={relation.id}
            href={href}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            title={title}
            aria-label={`${isExternal ? 'Open' : 'Watch'} ${title}`}
            className={cn(
              'group relative flex aspect-[2.05/1] overflow-hidden rounded-lg border bg-card',
              isLastOdd &&
                'col-span-2 aspect-[3.4/1] md:col-span-1 md:aspect-[2.05/1]',
            )}
          >
            <img
              src={coverOf(relation)}
              alt={`${title} cover`}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />

            {direction ? (
              <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                {direction}
              </span>
            ) : null}

            <div className="relative z-10 mt-auto flex w-full flex-col items-center px-2 pb-2.5 text-center text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.95)]">
              <span className="text-base font-extrabold leading-tight sm:text-lg md:text-xl">
                {labelOf(relation, isCurrent)}
              </span>
              {year ? (
                <span className="text-xs font-semibold leading-tight opacity-85 md:text-sm">
                  {year}
                </span>
              ) : null}
            </div>
          </Link>
        );
      })}
    </div>
  );
};
