import { describe, expect, test } from "bun:test";
import {
  anyOption,
  formatOptions,
  genreOptions,
  seasonOptions,
  sortOptions,
  statusOptions,
  yearOptions,
} from "@/hooks/useFilters";

describe("search filter options", () => {
  test("builds years from next year back to 1940", () => {
    const options = yearOptions(new Date(2026, 5, 1));

    expect(options[0]).toBe(anyOption);
    expect(options[1]).toEqual({ value: "2027", label: "2027" });
    expect(options.at(-1)).toEqual({ value: "1940", label: "1940" });
    expect(options).toHaveLength(89);
  });

  test("offers every supported season, format, status, and sort", () => {
    expect(seasonOptions.map((option) => option.value)).toEqual([
      "",
      "WINTER",
      "SPRING",
      "SUMMER",
      "FALL",
    ]);
    expect(formatOptions.map((option) => option.value)).toEqual([
      "",
      "TV",
      "TV_SHORT",
      "OVA",
      "ONA",
      "MOVIE",
      "SPECIAL",
      "MUSIC",
    ]);
    expect(statusOptions.map((option) => option.value)).toEqual([
      "",
      "RELEASING",
      "NOT_YET_RELEASED",
      "FINISHED",
      "CANCELLED",
    ]);
    expect(sortOptions[0].value).toBe("POPULARITY_DESC");
    expect(sortOptions.at(-1)?.value).toBe("TITLE_ENGLISH");
  });

  test("keeps genre values unique", () => {
    const values = genreOptions.map((option) => option.value);
    expect(new Set(values).size).toBe(values.length);
    expect(values).toContain("Slice of Life");
    expect(values).toContain("Sci-Fi");
  });
});
