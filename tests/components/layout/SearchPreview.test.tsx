import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import {
  SearchPreview,
  type SearchPreviewResult,
} from "@/components/layout/SearchPreview";

const results: SearchPreviewResult[] = [
  {
    id: 1,
    title: { english: "Attack on Titan" },
    year: 2013,
    type: "ANIME",
    format: "TV",
    totalEpisodes: 25,
    rating: 85,
    image: "https://example.com/cover.jpg",
  },
  {
    id: 2,
    title: { romaji: "Berserk" },
    year: null,
    format: null,
    episodes: null,
    rating: null,
    image: null,
  },
];

beforeEach(cleanup);
afterEach(cleanup);

describe("SearchPreview", () => {
  test("renders result metadata and handles view all", () => {
    let viewedAll = false;

    const { container } = render(
      <SearchPreview
        results={results}
        query="attack"
        selectedIndex={0}
        loading={false}
        onSelect={() => {}}
        onHover={() => {}}
        onViewAll={() => {
          viewedAll = true;
        }}
      />,
    );

    expect(container.textContent).toContain("Attack on Titan");
    expect(container.textContent).toContain("2013");
    expect(container.textContent).toContain("TV");
    expect(container.textContent).toContain("25");
    expect(container.textContent).toContain("85");
    expect(container.textContent).toContain("Berserk");
    expect(container.querySelector('img[src="https://example.com/cover.jpg"]')).toBeTruthy();

    fireEvent.mouseDown(screen.getByText("View all"));
    fireEvent.click(screen.getByText("View all"));
    expect(viewedAll).toBe(true);
  });

  test("handles hover and selection, and marks the selected option", () => {
    const selected: SearchPreviewResult[] = [];
    const hovered: number[] = [];

    render(
      <SearchPreview
        results={results}
        query="attack"
        selectedIndex={1}
        loading={false}
        onSelect={(result) => selected.push(result)}
        onHover={(index) => hovered.push(index)}
        onViewAll={() => {}}
      />,
    );

    const options = screen.getAllByRole("option");
    expect(options[0].getAttribute("aria-selected")).toBe("false");
    expect(options[1].getAttribute("aria-selected")).toBe("true");

    fireEvent.mouseEnter(options[0]);
    fireEvent.mouseDown(options[0]);
    fireEvent.click(options[0]);

    expect(hovered).toEqual([0]);
    expect(selected).toEqual([results[0]]);
  });

  test("shows a loading skeleton", () => {
    const { container } = render(
      <SearchPreview
        results={results}
        query="attack"
        selectedIndex={null}
        loading
        onSelect={() => {}}
        onHover={() => {}}
        onViewAll={() => {}}
      />,
    );

    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });

  test("shows an empty state for the query", () => {
    render(
      <SearchPreview
        results={[]}
        query="nothing"
        selectedIndex={null}
        loading={false}
        onSelect={() => {}}
        onHover={() => {}}
        onViewAll={() => {}}
      />,
    );

    expect(screen.getByText(/No results for “nothing”/)).toBeTruthy();
  });
});
