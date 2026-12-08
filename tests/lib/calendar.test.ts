import { test, expect } from "bun:test";
import {
  currentSeason,
  nextSeason,
  currentYear,
  formatDate,
} from "@/lib/calendar";

test("currentSeason follows the industry calendar", () => {
  const expected = [
    "WINTER", "WINTER", "WINTER", // Jan–Mar
    "SPRING", "SPRING", "SPRING", // Apr–Jun
    "SUMMER", "SUMMER", "SUMMER", // Jul–Sep
    "FALL", "FALL", "FALL", // Oct–Dec
  ];

  expected.forEach((season, month) => {
    expect(currentSeason(new Date(2026, month, 15))).toBe(season as never);
  });
});

test("nextSeason wraps FALL to WINTER", () => {
  expect(nextSeason("WINTER")).toBe("SPRING");
  expect(nextSeason("SPRING")).toBe("SUMMER");
  expect(nextSeason("SUMMER")).toBe("FALL");
  expect(nextSeason("FALL")).toBe("WINTER");
});

test("currentYear reads the passed clock", () => {
  expect(currentYear(new Date(2026, 11, 6))).toBe(2026);
});

test("formatDate renders date-only values in local time", () => {
  expect(formatDate("2026-01-05", "long")).toBe("January 5, 2026");
  expect(formatDate("2026-01-05", "short")).toBe("Jan 05, 2026");
  expect(formatDate("2026-01-05T23:00:00Z", "long")).toBe("January 5, 2026");
});

test("formatDate handles empty and invalid input", () => {
  expect(formatDate("")).toBe("");
  expect(formatDate(null)).toBe("");
  expect(formatDate(undefined)).toBe("");
  expect(formatDate("not-a-date")).toBe("not-a-date");
  expect(formatDate(new Date(Number.NaN))).toBe("Invalid Date");
  expect(formatDate(Number.NaN)).toBe("NaN");
});

test("formatDate accepts Date objects, timestamps, and relative non-numbers", () => {
  expect(formatDate(new Date(2026, 0, 5), "long")).toBe("January 5, 2026");
  expect(formatDate(new Date(2026, 0, 5).getTime(), "short")).toBe(
    "Jan 05, 2026",
  );
  expect(formatDate("2026-01-05", "relative")).toBe("January 5, 2026");
  expect(formatDate(Number.NaN, "relative")).toBe("NaN");
});

test("formatDate relative labels use the passed now", () => {
  const now = new Date(2026, 11, 6, 12, 0, 0);
  const at = (daysAgo: number, hour = 9, minute = 30) =>
    new Date(2026, 11, 6 - daysAgo, hour, minute).getTime();

  expect(formatDate(at(0), "relative", now)).toStartWith("Today at ");
  expect(formatDate(at(1), "relative", now)).toStartWith("Yesterday at ");
  expect(formatDate(at(3), "relative", now)).toBe("3 days ago");

  const old = at(10);
  expect(formatDate(old, "relative", now)).toBe(
    new Date(old).toLocaleDateString(),
  );
});
