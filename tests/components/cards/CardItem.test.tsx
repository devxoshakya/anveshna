import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CardItem } from "@/components/cards/CardItem";

const anime = {
  id: 1,
  title: {
    english: "Test Title",
    romaji: "Test Title",
    native: "テスト",
  },
  image: "/test.jpg",
  description: "Test Description",
  type: "TV",
  format: "TV",
  status: "FINISHED",
  year: 2024,
  totalEpisodes: 12,
  rating: 88,
  genres: ["Action"],
};

beforeEach(cleanup);
afterEach(cleanup);

describe("CardItem", () => {
  test("renders the media details and link", () => {
    const { container } = render(<CardItem anime={anime} />);

    expect(screen.getByRole("link").getAttribute("href")).toBe("/watch/1");
    expect(screen.getByText("Test Title")).toBeTruthy();
    expect(screen.getByText("2024")).toBeTruthy();
    expect(screen.getByText("12")).toBeTruthy();
    expect(screen.getByText("88")).toBeTruthy();
    expect(container.querySelector("img")?.getAttribute("src")).toBe(
      "/test.jpg",
    );
  });

  test("truncates long titles while keeping the full title attribute", () => {
    const title = "This title is deliberately much longer than thirty-five";
    render(<CardItem anime={{ ...anime, title: { english: title } }} />);

    expect(screen.getByTitle(title)).toBeTruthy();
    expect(screen.getByText(`${title.slice(0, 35)}...`)).toBeTruthy();
  });

  test("eager loads priority images and falls back to a placeholder", () => {
    const { container } = render(
      <CardItem
        anime={{ ...anime, image: undefined }}
        priority
      />,
    );

    const image = container.querySelector("img");
    expect(image?.getAttribute("src")).toBe("/placeholder-anime.jpg");
    expect(image?.getAttribute("loading")).toBe("eager");
  });

  test("shows hover-only format details", () => {
    const { container } = render(<CardItem anime={anime} />);
    const link = screen.getByRole("link");

    expect(screen.queryByText("TV")).toBeNull();

    fireEvent.mouseEnter(link);
    expect(screen.getByText("TV")).toBeTruthy();
    expect(container.querySelector(".opacity-100")).toBeTruthy();

    fireEvent.mouseLeave(link);
    expect(screen.queryByText("TV")).toBeNull();
  });

  test("renders nothing without a usable id", () => {
    const { container } = render(
      <CardItem anime={{ title: { english: "No id" } }} />,
    );

    expect(container.firstChild).toBeNull();
  });
});
