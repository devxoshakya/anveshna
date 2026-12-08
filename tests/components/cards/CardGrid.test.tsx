import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { CardGrid } from "@/components/cards/CardGrid";

const animeList = [
  {
    id: 1,
    title: { english: "Anime 1", romaji: "Anime 1", native: "アニメ1" },
    image: "/test1.jpg",
    format: "TV",
    status: "FINISHED",
  },
  {
    id: 2,
    title: { english: "Anime 2", romaji: "Anime 2", native: "アニメ2" },
    image: "/test2.jpg",
    format: "TV",
    status: "FINISHED",
  },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function setViewport({
  innerHeight,
  documentHeight,
  scrollTop = 0,
}: {
  innerHeight: number;
  documentHeight: number;
  scrollTop?: number;
}) {
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    value: innerHeight,
  });
  Object.defineProperty(document.documentElement, "offsetHeight", {
    configurable: true,
    value: documentHeight,
  });
  Object.defineProperty(document.documentElement, "scrollTop", {
    configurable: true,
    value: scrollTop,
  });
}

beforeEach(cleanup);
afterEach(cleanup);

describe("CardGrid", () => {
  test("renders cards and lazily loads later items", () => {
    const many = Array.from({ length: 5 }, (_, index) => ({
      ...animeList[0],
      id: index + 1,
      title: { english: `Anime ${index + 1}` },
    }));

    render(
      <CardGrid animeData={many} hasNextPage={false} onLoadMore={() => {}} />,
    );

    expect(screen.getAllByRole("link")).toHaveLength(5);
    const images = Array.from(document.querySelectorAll("img"));
    expect(images.slice(0, 4).map((image) => image.getAttribute("loading"))).toEqual([
      "eager",
      "eager",
      "eager",
      "eager",
    ]);
    expect(images[4].getAttribute("loading")).toBe("lazy");
  });

  test("loads more near the bottom and throttles repeated scrolls", async () => {
    const onLoadMore = mock(() => {});
    setViewport({ innerHeight: 1000, documentHeight: 1000 });

    render(
      <CardGrid
        animeData={animeList}
        hasNextPage
        onLoadMore={onLoadMore}
      />,
    );

    fireEvent.scroll(window);
    await wait(250);
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    fireEvent.scroll(window);
    await wait(250);
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    await wait(800);
    fireEvent.scroll(window);
    await wait(250);
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });

  test("does not load when the next page is unavailable", async () => {
    const onLoadMore = mock(() => {});
    setViewport({ innerHeight: 1000, documentHeight: 1000 });

    const { rerender } = render(
      <CardGrid
        animeData={animeList}
        hasNextPage={false}
        onLoadMore={onLoadMore}
      />,
    );

    fireEvent.scroll(window);
    await wait(250);
    expect(onLoadMore).not.toHaveBeenCalled();

    rerender(
      <CardGrid animeData={animeList} hasNextPage onLoadMore={onLoadMore} />,
    );
    fireEvent.scroll(window);
    await wait(250);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });
});
