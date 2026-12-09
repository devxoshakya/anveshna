"use client";

import { WindBreakerAnimeCard } from "@/components/cards/TrendingAnimeCard";
import { AppSelect } from "@/components/ui/app-select";
import { useTrendingFeed } from "@/hooks/useTrendingFeed";
import { currentSeason, currentYear, type Season } from "@/lib/calendar";
import { ArrowLeft, ArrowRight, Calendar, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";

const SEASONS: Season[] = ["WINTER", "SPRING", "SUMMER", "FALL"];
const PER_PAGE = 21;
const FIRST_TRENDING_YEAR = 1978;

function formatSeason(season: Season) {
  return season.charAt(0) + season.slice(1).toLowerCase();
}

export default function TrendingAnimePage() {
  const now = new Date();
  const thisYear = currentYear(now);
  const [season, setSeason] = useState<Season>(() => currentSeason(now));
  const [selectedYear, setSelectedYear] = useState(() =>
    thisYear.toString(),
  );
  const [page, setPage] = useState(1);

  const { animeList, pagination, loading } = useTrendingFeed({
    page,
    perPage: PER_PAGE,
    season,
    year: selectedYear,
  });

  const years = useMemo(
    () =>
      Array.from({ length: thisYear - FIRST_TRENDING_YEAR }, (_, index) =>
        (thisYear - index).toString(),
      ),
    [thisYear],
  );

  return (
    <div className="mt-16 max-w-8xl mx-auto px-3 sm:px-4 md:px-0">
      <div className="mb-8 rounded-lg border border-[color:var(--border)] bg-background p-3 shadow-sm sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-left">
            <TrendingUp className="hidden h-5 w-5 text-primary lg:block" />
            <h2 className="text-lg font-semibold lg:text-xl">
              <span className="lg:hidden">
                {formatSeason(season)} {selectedYear} Anime
              </span>
              <span className="hidden lg:inline">
                Trending Anime from {selectedYear} in {formatSeason(season)}
              </span>
            </h2>
          </div>

          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center lg:w-auto">
            <div className="grid w-full grid-cols-4 gap-1 rounded-md bg-muted/50 p-1 sm:flex sm:w-auto">
              {SEASONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={season === option}
                  onClick={() => {
                    setSeason(option);
                    setPage(1);
                  }}
                  className={`flex-1 rounded-md px-2 py-1.5 text-sm font-medium transition-colors sm:flex-none md:px-3 ${
                    season === option
                      ? "border-2 bg-background text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {formatSeason(option)}
                </button>
              ))}
            </div>

            <AppSelect
              ariaLabel="Select year"
              className="w-full sm:w-28"
              compact
              leadingIcon={<Calendar className="h-3.5 w-3.5" />}
              onChange={(value) => {
                setSelectedYear(value);
                setPage(1);
              }}
              options={years.map((year) => ({ value: year, label: year }))}
              value={selectedYear}
            />
          </div>
        </div>
      </div>

      <div>
        {loading ? (
          <div className="grid grid-cols-1 gap-4 animate-pulse lg:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="bg-muted h-96 rounded-lg" />
            ))}
          </div>
        ) : animeList.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {animeList.map((anime, index) => (
              <WindBreakerAnimeCard
                key={anime.id}
                anime={anime}
                priority={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Calendar className="h-12 w-12 mb-4 opacity-40" />
            <p className="text-lg font-medium">
              No anime found for {formatSeason(season)} {selectedYear}.
            </p>
            <p className="text-sm mt-2">
              Try selecting a different season or year.
            </p>
          </div>
        )}
      </div>

      {animeList.length > 0 && (
        <div className="flex justify-end items-center mt-8">
          <div className="flex items-center bg-muted/30 rounded-md overflow-hidden">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="flex items-center justify-center p-2 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
              aria-label="Previous page"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="px-4 py-2 text-sm font-medium">{page}</div>
            <button
              type="button"
              onClick={() => setPage(page + 1)}
              disabled={pagination ? !pagination.hasNextPage : true}
              className="flex items-center justify-center p-2 text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
              aria-label="Next page"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
