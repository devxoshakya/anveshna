import React from "react";
import Image from "next/image";
import { StatusIndicator } from "@/components/shared/StatusIndicator";
import { FaStar, FaCalendarAlt, FaFire, FaTv } from "react-icons/fa";
import { SiMyanimelist, SiAnilist } from "react-icons/si";
import { cn } from "@/lib/utils";
import { toMediaSummary } from "@/lib/media";

interface WindBreakerAnimeCardProps {
  anime: any;
  priority?: boolean;
}

export const WindBreakerAnimeCard: React.FC<WindBreakerAnimeCardProps> = ({
  anime,
  priority = false,
}) => {
  const media = toMediaSummary(anime);
  const title = media.title;
  const romajiTitle = media.romaji || "";
  const description = media.description;
  const image = media.image;
  const type = media.format;
  const releaseDate = media.year;
  const popularity = media.popularity;
  const episodes = media.currentEpisode ?? media.episodes;
  const totalEpisodes = media.episodes;
  const rating = media.rating;
  const genres = media.genres;
  const status = media.status || "Ongoing";
  const malId = media.malId;
  const alId = media.anilistId;
  const duration = media.duration;
  const nativeTitle = media.native || "";
  const color = media.color;

  // CSS color variables from globals.css
  const cardBg = "bg-card";
  const cardBorder = "border border-[color:var(--border)]";
  const cardShadow = "shadow-md";
  const cardRadius = "rounded-xl";
  const pillBg = "bg-muted";
  const pillText = "text-muted-foreground";
  const genrePillText = "text-secondary-foreground";
  const titleText = "text-foreground";
  const subtitleText = "text-amber-600";
  const descText = "text-muted-foreground";

  return (
    <div
      className={cn(
        cardBg,
        cardBorder,
        cardShadow,
        cardRadius,
        "flex w-full flex-row items-start gap-3 overflow-hidden p-3 transition-shadow duration-300 sm:gap-4 sm:p-4"
      )}
      style={{
        minHeight: 220,
        cursor: "pointer",
        boxShadow: `0 2px 8px 0 ${color}22`,
      }}
    >
      {/* Image + Cover */}
      <div className="flex w-28 shrink-0 flex-col items-center gap-2 sm:w-40">
        <div className="relative aspect-[5/7] w-full overflow-hidden rounded-lg bg-muted">
          {image && (
            <Image
              src={image}
              alt={title}
              width={900}
              height={1800}
              sizes="(max-width: 640px) 112px, 160px"
              className="h-full w-full object-cover object-center"
              priority={priority}
            />
          )}
        </div>
        {/* MAL & AL links below image, full width of image */}
        <div className="mt-2 flex w-full items-center justify-center gap-2">
          {alId && (
            <a
              href={`https://anilist.co/anime/${alId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1 flex-1 px-0 py-1 rounded bg-secondary text-secondary-foreground font-semibold text-sm border border-[color:var(--border)] shadow hover:bg-secondary/80 transition min-w-0"
              style={{ width: '50%' }}
            >
              <SiAnilist className="w-6 h-6" />
            </a>
          )}
          {malId && (
            <a
              href={`https://myanimelist.net/anime/${malId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center flex-1 px-0 py-0 rounded bg-secondary text-secondary-foreground font-semibold text-sm border border-[color:var(--border)] shadow hover:bg-secondary/80 transition min-w-0"
              style={{ width: '50%' }}
            >
              <SiMyanimelist className="w-8 h-8" />
            </a>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mb-1 flex items-center gap-2">
          <StatusIndicator status={status} />
          <h2 className={cn("line-clamp-2 text-lg font-bold sm:text-xl", titleText, "leading-tight")}>
            {title}
          </h2>
        </div>
        {romajiTitle && (
          <div className={cn("mb-1 line-clamp-1 text-xs", subtitleText)}>
            {romajiTitle}
          </div>
        )}
        {nativeTitle && (
          <div className="text-[10px] text-muted-foreground mb-1 italic">
            {nativeTitle}
          </div>
        )}
        <div className={cn("mb-2 line-clamp-2 text-sm leading-[1.3] sm:line-clamp-3", descText)}>
          {description}
        </div>
        {/* Info Pills */}
        <div className="flex flex-wrap gap-2 mb-2 items-center">
          {type && (
            <span
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded",
                pillBg,
                pillText,
                "font-semibold text-xs"
              )}
            >
              <FaTv className="w-3 h-3 opacity-70" /> {type}
            </span>
          )}
          {releaseDate && (
            <span
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded",
                pillBg,
                pillText,
                "font-semibold text-xs"
              )}
            >
              <FaCalendarAlt className="w-3 h-3 opacity-70" /> {releaseDate}
            </span>
          )}
          {popularity && (
            <span
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded",
                pillBg,
                pillText,
                "font-semibold text-xs"
              )}
            >
              <FaFire className="w-3 h-3 opacity-70" />{" "}
              {popularity.toLocaleString()}
            </span>
          )}
          {episodes && (
            <span
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded",
                pillBg,
                pillText,
                "font-semibold text-xs"
              )}
            >
              EP
              <span className="font-bold">{episodes}</span> /{" "}
              <span className="opacity-70">
                {totalEpisodes || episodes}
              </span>
            </span>
          )}
          {duration && (
            <span
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded",
                pillBg,
                pillText,
                "font-semibold text-xs"
              )}
            >
              <span>{duration}m</span>
            </span>
          )}
          {rating && (
            <span
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded",
                pillBg,
                "text-green-700",
                "font-semibold text-xs"
              )}
            >
              <FaStar className="w-3 h-3 mb-[2px]" /> {rating}
            </span>
          )}
        </div>
        {/* Genre Pills */}
        <div className="flex flex-wrap gap-1 mt-1">
          {genres.map((genre: string, idx: number) => (
            <span
              key={genre}
              className={cn(
                "text-xs px-1 py-0.5 rounded-sm font-semibold",
                genrePillText,
              
              )}
              style={{ background: color, color: "#fff" }}
            >
              {genre}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WindBreakerAnimeCard;
