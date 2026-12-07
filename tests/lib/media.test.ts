import { describe, expect, test } from "bun:test";
import { toMediaSummary, topRated } from "@/lib/media";

describe("media summary", () => {
  test("reads object and string titles", () => {
    expect(
      toMediaSummary({
        title: { english: "English", romaji: "Romaji", native: "Native" },
      }),
    ).toMatchObject({
      title: "English",
      romaji: "Romaji",
      native: "Native",
    });

    expect(toMediaSummary({ title: "A string title" }).title).toBe(
      "A string title",
    );
    expect(toMediaSummary({}).title).toBe("Untitled");
  });

  test("falls back across image fields", () => {
    expect(toMediaSummary({ image: "image.jpg" }).image).toBe("image.jpg");
    expect(
      toMediaSummary({ coverImage: { large: "large.jpg" } }).image,
    ).toBe("large.jpg");
    expect(toMediaSummary({ cover: "cover.jpg" }).image).toBe("cover.jpg");
    expect(toMediaSummary({ cover: "cover.jpg" }).banner).toBe("cover.jpg");
  });

  test("falls back across year, rating, and episode fields", () => {
    expect(toMediaSummary({ year: 2026 }).year).toBe(2026);
    expect(toMediaSummary({ releaseDate: "2024-04-01" }).year).toBe("2024");
    expect(toMediaSummary({ seasonYear: 2020 }).year).toBe(2020);
    expect(toMediaSummary({ score: 82 }).rating).toBe(82);
    expect(toMediaSummary({ averageScore: 75 }).rating).toBe(75);
    expect(toMediaSummary({ totalEpisodes: 12 }).episodes).toBe(12);
    expect(toMediaSummary({ episodes: 24 }).episodes).toBe(24);
  });

  test("marks manga and novel links external", () => {
    const manga = toMediaSummary({ id: 1, format: "MANGA" });
    const anime = toMediaSummary({ id: 1, format: "TV" });

    expect(manga.href).toBe("https://anilist.co/manga/1");
    expect(manga.external).toBe(true);
    expect(anime.href).toBe("/watch/1");
    expect(anime.external).toBe(false);
  });

  test("strips HTML from descriptions", () => {
    expect(
      toMediaSummary({ description: "<p>Hello <b>world</b></p>\n\nAgain" })
        .description,
    ).toBe("Hello world Again");
  });

  test("does not invent an id", () => {
    expect(toMediaSummary({ title: "No id" }).id).toBeUndefined();
    expect(toMediaSummary({ title: "No id" }).href).toBeUndefined();
  });
});

describe("topRated", () => {
  test("sorts a copy by rating and applies the limit", () => {
    const items = [
      { id: 1, rating: 70 },
      { id: 2, rating: 95 },
      { id: 3, rating: null },
      { id: 4, rating: 85 },
    ];

    expect(topRated(items, 2).map((item) => item.id)).toEqual([2, 4]);
    expect(items.map((item) => item.id)).toEqual([1, 2, 3, 4]);
  });

  test("treats missing ratings as zero", () => {
    expect(
      topRated([{ id: 1 }, { id: 2, rating: 1 }], 2).map((item) => item.id),
    ).toEqual([2, 1]);
    expect(topRated([], 5)).toEqual([]);
  });
});
