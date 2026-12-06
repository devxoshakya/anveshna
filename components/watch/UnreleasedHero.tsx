import React from 'react';

const releaseInfo = (anime: any) => {
  const raw = anime.releaseDate || anime.startDate || '';
  const fullDate = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);

  if (fullDate) {
    const date = new Date(
      Number(fullDate[1]),
      Number(fullDate[2]) - 1,
      Number(fullDate[3]),
    );

    return {
      label: 'Release Date',
      value: date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
    };
  }

  const year = /^(\d{4})/.exec(raw)?.[1];
  return year
    ? { label: 'Release Year', value: year }
    : { label: 'Release Date', value: 'TBA' };
};

export const UnreleasedHero: React.FC<{ anime: any }> = ({ anime }) => {
  const release = releaseInfo(anime);
  const trailerId = anime.trailer?.id;
  const title =
    anime.title?.english ||
    anime.title?.romaji ||
    anime.title?.userPreferred ||
    'Untitled';

  const releasePanel = (
    <div className="flex min-h-[20rem] w-full flex-col items-center justify-center rounded-xl border bg-card p-6 text-center md:min-h-[26rem]">
      <span className="text-[11px] font-extrabold uppercase tracking-[0.3em] text-muted-foreground">
        {release.label}
      </span>
      <strong className="mt-2 max-w-full break-words text-balance text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
        {release.value}
      </strong>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <span className="rounded-full border px-3 py-1 text-[11px] font-bold">
          {anime.format || 'TV'}
        </span>
        <span className="rounded-full border px-3 py-1 text-[11px] font-bold">
          Not Yet Released
        </span>
      </div>
    </div>
  );

  if (!trailerId) {
    return <div className="mb-6">{releasePanel}</div>;
  }

  return (
    <section className="mb-6 grid gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="aspect-video overflow-hidden rounded-xl border bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${trailerId}`}
          title={`${title} trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
      {releasePanel}
    </section>
  );
};
