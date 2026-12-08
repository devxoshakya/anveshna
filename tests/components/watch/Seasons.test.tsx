import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { Seasons } from "@/components/watch/Seasons";

beforeEach(cleanup);
afterEach(cleanup);

describe("Seasons", () => {
  test("lists relations with direction badges", () => {
    const { container } = render(
      <Seasons
        relations={[
          {
            id: 1,
            relationType: "PREQUEL",
            format: "TV",
            year: 2023,
            title: { english: "Show Season 1" },
            image: "https://example.com/1.jpg",
          },
          {
            id: 3,
            relationType: "SEQUEL",
            format: "TV",
            year: 2025,
            title: { english: "Show Season 3" },
            image: "https://example.com/3.jpg",
          },
          {
            id: 4,
            relationType: "SEQUEL",
            format: "MOVIE",
            year: 2026,
            title: { english: "Show Movie" },
            image: "https://example.com/movie-poster.jpg",
            cover: "https://example.com/movie-banner.jpg",
          },
        ]}
        current={{
          id: 2,
          format: "TV",
          year: 2024,
          title: { english: "Show Season 2" },
          image: "https://example.com/2.jpg",
        }}
      />,
    );

    expect(container.textContent).toContain("Season 1");
    expect(container.textContent).toContain("Season 2");
    expect(container.textContent).toContain("Season 3");
    expect(container.textContent).toContain("Movie");
    expect(container.textContent).toContain("Previous");
    expect(container.textContent).toContain("Next");
    expect(container.textContent).toContain("Current");
    expect(
      container.querySelector('img[src="https://example.com/movie-banner.jpg"]'),
    ).toBeTruthy();
  });

  test("adds the current entry when it is not already a relation", () => {
    const { container } = render(
      <Seasons
        relations={[
          {
            id: 1,
            relationType: "PREQUEL",
            year: 2023,
            title: { english: "First" },
            image: "/1.jpg",
          },
        ]}
        current={{
          id: 2,
          format: "OVA",
          title: { english: "Current OVA" },
          image: "/2.jpg",
        }}
      />,
    );

    expect(container.textContent).toContain("Current");
    expect(container.textContent).toContain("OVA");
    expect(
      container.querySelector('a[href="/watch/2"]')?.getAttribute("aria-label"),
    ).toBe("Watch Current OVA");
  });

  test("marks external relations and skips entries without a link", () => {
    const { container } = render(
      <Seasons
        relations={[
          {
            id: 10,
            relationType: "SEQUEL",
            format: "MANGA",
            year: 2025,
            title: { english: "External Show" },
            image: "/external.jpg",
          },
          {
            relationType: "PREQUEL",
            title: { english: "No id" },
          },
        ]}
      />,
    );

    const link = container.querySelector("a");
    expect(link?.getAttribute("target")).toBe("_blank");
    expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link?.getAttribute("aria-label")).toBe("Open External Show");
    expect(container.querySelectorAll("a")).toHaveLength(1);
  });

  test("labels current non-season formats and movie titles", () => {
    const { container } = render(
      <Seasons
        relations={[
          {
            id: 1,
            isCurrent: true,
            format: "TV_SHORT",
            title: { english: "Short" },
            image: "/1.jpg",
          },
          {
            id: 2,
            isCurrent: true,
            format: "ONA",
            title: { english: "Ona" },
            image: "/2.jpg",
          },
          {
            id: 3,
            isCurrent: true,
            format: "SPECIAL",
            title: { english: "Special" },
            image: "/3.jpg",
          },
          {
            id: 4,
            title: { english: "The Movie" },
            image: "/4.jpg",
          },
        ]}
      />,
    );

    expect(container.textContent).toContain("TV Short");
    expect(container.textContent).toContain("ONA");
    expect(container.textContent).toContain("Special");
    expect(container.textContent).toContain("Movie");
  });
});
