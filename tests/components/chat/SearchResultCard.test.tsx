import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { SearchResultCard } from "@/components/chat/SearchResultCard";

const result = {
  success: true,
  id: 42,
  result: {
    anilist_id: 42,
    anime: "Frieren",
    overview: "A quiet journey.",
    episodes: 28,
    genres: ["Adventure", "Fantasy"],
    review: "A thoughtful adaptation.",
    confidence: "High" as const,
  },
  media: {
    id: 42,
    title: {
      english: "Frieren: Beyond Journey's End",
      romaji: "Sousou no Frieren",
    },
    image: "/frieren.jpg",
    trailer: { id: "trailer-1" },
    recommendations: [
      {
        id: 2,
        title: { english: "Second Show", romaji: "Second Show" },
        rating: 80,
      },
      {
        id: 3,
        title: { english: "First Show", romaji: "First Show" },
        rating: 95,
      },
    ],
    relations: [
      {
        id: 41,
        title: { english: "Previous Show", romaji: "Previous Show" },
        relationType: "PREQUEL",
      },
    ],
  },
};

describe("SearchResultCard", () => {
  beforeEach(cleanup);
  afterEach(cleanup);

  test("renders the identified anime details", () => {
    const { container } = render(<SearchResultCard result={result} />);

    expect(screen.getByText("A quiet journey.")).toBeTruthy();
    expect(screen.getByText("Adventure")).toBeTruthy();
    expect(screen.getByText("Fantasy")).toBeTruthy();
    expect(screen.getByText("A thoughtful adaptation.")).toBeTruthy();
    expect(screen.getByText("SEASONS")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Watch Previous Show" }),
    ).toBeTruthy();
    expect(screen.getByText("RECOMMENDED ANIME")).toBeTruthy();
    expect(screen.getByText("Second Show")).toBeTruthy();
    expect(container.querySelector('a[href="/watch/42"]')).toBeTruthy();
  });

  test("opens the trailer and closes it with Escape", () => {
    const { container } = render(<SearchResultCard result={result} />);

    fireEvent.click(screen.getByRole("button", { name: /watch trailer/i }));

    const iframe = container.querySelector("iframe");
    expect(iframe?.getAttribute("src")).toBe(
      "https://www.youtube.com/embed/trailer-1",
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(container.querySelector("iframe")).toBeNull();
  });

  test("falls back to an icon when the image fails", () => {
    const { container } = render(<SearchResultCard result={result} />);
    const image = screen.getByAltText("Frieren");

    fireEvent.error(image);

    expect(screen.queryByAltText("Frieren")).toBeNull();
    expect(container.querySelector("svg")).toBeTruthy();
  });

  test("closes the trailer overlay without closing from its content", () => {
    const { container } = render(<SearchResultCard result={result} />);

    fireEvent.click(screen.getByRole("button", { name: /watch trailer/i }));
    const content = container.querySelector("iframe")?.parentElement;
    expect(content).toBeTruthy();

    fireEvent.click(content!);
    expect(container.querySelector("iframe")).toBeTruthy();

    fireEvent.click(content!.parentElement!);
    expect(container.querySelector("iframe")).toBeNull();
  });

  test("falls back to an icon without a banner image", () => {
    render(
      <SearchResultCard
        result={{ ...result, media: { ...result.media, image: undefined } }}
      />,
    );

    expect(screen.queryByAltText("Frieren")).toBeNull();
    expect(screen.getByText("A quiet journey.")).toBeTruthy();
  });

  test("renders nothing without a successful match", () => {
    const { container } = render(
      <SearchResultCard result={{ success: false, error: "No match" }} />,
    );

    expect(container.firstChild).toBeNull();
  });
});
