import { anyOption, sortOptions, type Option } from "@/hooks/useFilters";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

export interface SearchFiltersState {
  genres: Option[];
  year: Option;
  season: Option;
  format: Option;
  status: Option;
  sort: Option;
}

function option(value: string | null): Option {
  return value ? { value, label: value } : anyOption;
}

function parseFilters(params: URLSearchParams): SearchFiltersState {
  const genres = params.get("genres");
  const sort =
    sortOptions.find((option) => option.value === params.get("sort")) ??
    sortOptions[0];

  return {
    genres: genres
      ? genres.split(",").map((value) => ({ value, label: value }))
      : [],
    year: option(params.get("year")),
    season: option(params.get("season")),
    format: option(params.get("format")),
    status: option(params.get("status")),
    sort,
  };
}

function toSearchParams(
  current: URLSearchParams,
  filters: SearchFiltersState,
): URLSearchParams {
  const params = new URLSearchParams();
  const query = current.get("query");

  if (query) params.set("query", query);
  if (filters.genres.length > 0) {
    params.set("genres", filters.genres.map((genre) => genre.value).join(","));
  }
  if (filters.year.value) params.set("year", filters.year.value);
  if (filters.season.value) params.set("season", filters.season.value);
  if (filters.format.value) params.set("format", filters.format.value);
  if (filters.status.value) params.set("status", filters.status.value);
  params.set("sort", filters.sort.value);

  return params;
}

export function useSearchState() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<SearchFiltersState>(() =>
    parseFilters(searchParams),
  );

  const commit = useCallback(
    (next: SearchFiltersState) => {
      setFilters(next);
      router.push(`/search?${toSearchParams(searchParams, next).toString()}`, {
        scroll: false,
      });
    },
    [router, searchParams],
  );

  const updateFilter = useCallback(
    <K extends keyof SearchFiltersState>(
      key: K,
      value: SearchFiltersState[K],
    ) => {
      commit({ ...filters, [key]: value });
    },
    [commit, filters],
  );

  const resetFilters = useCallback(() => {
    commit({
      genres: [],
      year: anyOption,
      season: anyOption,
      format: anyOption,
      status: anyOption,
      sort: sortOptions[0],
    });
  }, [commit]);

  return { filters, updateFilter, resetFilters };
}
