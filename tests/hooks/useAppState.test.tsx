import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import { useHomeTab } from "@/hooks/useHomeTab";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { useIsMobile } from "@/hooks/use-mobile";
import { useWindowWidth } from "@/hooks/useWindowWidth";
import {
  savePlaybackTime,
  saveWatchHistoryItem,
} from "@/lib/watch-history";
import { useWatchHistoryStore } from "@/lib/stores/watch-history";

const originalWidth = window.innerWidth;

function setWidth(width: number) {
  Object.defineProperty(window, "innerWidth", {
    configurable: true,
    value: width,
  });
}

beforeEach(() => {
  useWatchHistoryStore.setState({ watchHistory: {}, episodeProgress: {} });
  localStorage.clear();
  setWidth(1024);
});

afterEach(() => {
  setWidth(originalWidth);
});

describe("useHomeTab", () => {
  test("restores a recent saved tab", () => {
    localStorage.setItem(
      "home tab",
      JSON.stringify({ tab: "POPULAR", timestamp: Date.now() }),
    );

    const { result } = renderHook(() => useHomeTab());
    expect(result.current[0]).toBe("POPULAR");
  });

  test("ignores expired, malformed, and unknown tabs", () => {
    localStorage.setItem(
      "home tab",
      JSON.stringify({ tab: "POPULAR", timestamp: Date.now() - 300001 }),
    );
    const expired = renderHook(() => useHomeTab());
    expect(expired.result.current[0]).toBe("TRENDING");

    localStorage.setItem("home tab", "not json");
    const malformed = renderHook(() => useHomeTab());
    expect(malformed.result.current[0]).toBe("TRENDING");

    localStorage.setItem(
      "home tab",
      JSON.stringify({ tab: "NEW", timestamp: Date.now() }),
    );
    const unknown = renderHook(() => useHomeTab());
    expect(unknown.result.current[0]).toBe("TRENDING");
  });

  test("persists tab changes", () => {
    const { result } = renderHook(() => useHomeTab());

    act(() => result.current[1]("TOP RATED"));

    expect(result.current[0]).toBe("TOP RATED");
    expect(JSON.parse(localStorage.getItem("home tab") ?? "{}").tab).toBe(
      "TOP RATED",
    );
  });
});

describe("useWatchHistory", () => {
  test("loads, removes, and clears history entries", async () => {
    saveWatchHistoryItem("1", {
      episodeNumber: 1,
      episodeId: "1-1",
      animeTitle: "First",
    });
    savePlaybackTime("1-1", { currentTime: 90, playbackPercentage: 50 });
    saveWatchHistoryItem("2", {
      episodeNumber: 2,
      episodeId: "2-2",
      animeTitle: "Second",
    });

    const { result } = renderHook(() => useWatchHistory());
    await waitFor(() => expect(result.current.entries).toHaveLength(2));

    act(() => result.current.removeEntry("1"));
    expect(result.current.entries.map((entry) => entry.animeId)).toEqual(["2"]);

    act(() => result.current.clearAll());
    expect(result.current.entries).toEqual([]);
    expect(localStorage.getItem("watch-history")).toBeNull();
    expect(localStorage.getItem("all_episode_times")).toBeNull();
  });
});

describe("viewport hooks", () => {
  test("useWindowWidth follows resize events", async () => {
    setWidth(500);
    const { result } = renderHook(() => useWindowWidth(1200));

    await waitFor(() => expect(result.current).toBe(500));

    setWidth(900);
    act(() => window.dispatchEvent(new Event("resize")));
    expect(result.current).toBe(900);
  });

  test("useIsMobile uses the 768px breakpoint", async () => {
    setWidth(500);
    const { result } = renderHook(() => useIsMobile());

    await waitFor(() => expect(result.current).toBe(true));

    setWidth(900);
    act(() => window.dispatchEvent(new Event("resize")));
    expect(result.current).toBe(false);
  });
});
