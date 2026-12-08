import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HistoryCard } from "@/components/history/HistoryCard";
import type { WatchHistoryEntry } from "@/lib/watch-history";

const entry: WatchHistoryEntry = {
  animeId: "42",
  animeTitle: "Frieren",
  episodeNumber: 3,
  episodeId: "42-3",
  timestamp: 1,
  episodeImage: "/episode.jpg",
  playbackInfo: { currentTime: 90, playbackPercentage: 40 },
};

describe("HistoryCard", () => {
  let restoreConsole: () => void;

  beforeEach(() => {
    cleanup();
    const originalError = console.error;
    const originalWarn = console.warn;
    const ignoreImageWarning = (args: unknown[]) =>
      typeof args[0] === "string" && args[0].startsWith("Image with src");
    console.error = (...args: unknown[]) => {
      if (ignoreImageWarning(args)) return;
      originalError(...args);
    };
    console.warn = (...args: unknown[]) => {
      if (ignoreImageWarning(args)) return;
      originalWarn(...args);
    };
    restoreConsole = () => {
      console.error = originalError;
      console.warn = originalWarn;
    };
  });

  afterEach(() => {
    cleanup();
    restoreConsole();
  });

  test("renders the episode, resume link, and progress", () => {
    const { container } = render(
      <HistoryCard entry={entry} onRemove={() => {}} />,
    );

    expect(screen.getByText("Frieren")).toBeTruthy();
    expect(screen.getByText("EP 3")).toBeTruthy();
    expect(
      screen.getByRole("link", {
        name: "Continue Frieren episode 3",
      }).getAttribute("href"),
    ).toBe("/watch/42?ep=3");
    expect(
      (container.querySelector(".bg-red-500") as HTMLElement).style.width,
    ).toBe("40%");
  });

  test("uses a minimum progress width and hides it without progress", () => {
    const { container, rerender } = render(
      <HistoryCard
        entry={{ ...entry, playbackInfo: { currentTime: 1, playbackPercentage: 1 } }}
        onRemove={() => {}}
      />,
    );

    expect(
      (container.querySelector(".bg-red-500") as HTMLElement).style.width,
    ).toBe("5%");

    rerender(
      <HistoryCard
        entry={{ ...entry, playbackInfo: { currentTime: 0, playbackPercentage: 0 } }}
        onRemove={() => {}}
      />,
    );
    expect(container.querySelector(".bg-red-500")).toBeNull();
  });

  test("calls onRemove with the anime id", () => {
    let removed = "";
    render(
      <HistoryCard entry={entry} onRemove={(animeId) => (removed = animeId)} />,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Remove from watch history" }),
    );

    expect(removed).toBe("42");
  });
});
