export type Season = "WINTER" | "SPRING" | "SUMMER" | "FALL";

const SEASONS: Season[] = ["WINTER", "SPRING", "SUMMER", "FALL"];
const DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})/;

/** Anime seasons follow the industry calendar: Jan–Mar, Apr–Jun, Jul–Sep, Oct–Dec. */
export function currentSeason(now: Date): Season {
  const month = now.getMonth();
  if (month <= 2) return "WINTER";
  if (month <= 5) return "SPRING";
  if (month <= 8) return "SUMMER";
  return "FALL";
}

export function nextSeason(season: Season): Season {
  return SEASONS[(SEASONS.indexOf(season) + 1) % SEASONS.length];
}

export function currentYear(now: Date): number {
  return now.getFullYear();
}

export type DateStyle = "long" | "short" | "relative";

export interface DateParts {
  year: number | null;
  month: number | null;
  day: number | null;
}

type DateValue = string | number | Date | DateParts | null | undefined;

function parseDate(value: DateValue): Date | null {
  if (value === null || value === undefined || value === "") return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "object") {
    if (!value.year) return null;
    const date = new Date(
      value.year,
      (value.month ?? 1) - 1,
      value.day ?? 1,
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // Treat date-only prefixes as local midnight so the day never shifts by timezone.
  const match = DATE_PREFIX.exec(value);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(
  value: DateValue,
  style: DateStyle = "long",
  now: Date = new Date(),
): string {
  if (value === null || value === undefined || value === "") return "";

  if (style === "relative") {
    if (typeof value !== "number") return formatDate(value, "long", now);

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);

    const day = 86_400_000;
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    ).getTime();
    const startOfDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    ).getTime();
    const daysAgo = Math.round((startOfToday - startOfDate) / day);
    const time = date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (daysAgo === 0) return `Today at ${time}`;
    if (daysAgo === 1) return `Yesterday at ${time}`;
    if (daysAgo > 1 && daysAgo < 7) return `${daysAgo} days ago`;
    return date.toLocaleDateString();
  }

  const date = parseDate(value);
  if (!date) return String(value);

  const options: Intl.DateTimeFormatOptions =
    style === "long"
      ? { month: "long", day: "numeric", year: "numeric" }
      : { month: "short", day: "2-digit", year: "numeric" };

  return date.toLocaleDateString("en-US", options);
}
