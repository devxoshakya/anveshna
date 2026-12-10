import { beforeEach, describe, expect, test } from "bun:test";
import { useWatchHistoryStore } from "@/lib/stores/watch-history";
import {
  clearWatchHistory,
  readPlaybackTimes,
  readWatchHistoryEntries,
  removeWatchHistoryItem,
  savePlaybackTime,
  saveWatchHistoryItem,
} from "@/lib/watch-history";

function resetStore() {
  useWatchHistoryStore.setState({ watchHistory: {}, episodeProgress: {} });
  localStorage.clear();
}

describe("watch history", () => {
  beforeEach(resetStore);

  test("reads entries most-recent first", async () => {
    localStorage.setItem(
      "watch-history",
      JSON.stringify({
        1: { episodeNumber: 1, episodeId: "1-1", timestamp: 100 },
        2: { episodeNumber: 3, episodeId: "2-3", timestamp: 200 },
      }),
    );
    await useWatchHistoryStore.persist.rehydrate();

    const entries = readWatchHistoryEntries();
    expect(entries.map((entry) => entry.animeId)).toEqual(["2", "1"]);
    expect(entries[0].playbackInfo.currentTime).toBe(0);
  });

  test("merges playback progress into entries", () => {
    saveWatchHistoryItem("1", {
      episodeNumber: 1,
      episodeId: "1-1",
    });
    savePlaybackTime("1-1", { currentTime: 90, playbackPercentage: 50 });

    expect(readWatchHistoryEntries()[0].playbackInfo).toEqual({
      currentTime: 90,
      playbackPercentage: 50,
    });
    expect(readPlaybackTimes()["1-1"].currentTime).toBe(90);
  });

  test("removes one entry without touching the rest", () => {
    saveWatchHistoryItem("1", { episodeNumber: 1, episodeId: "1-1" });
    saveWatchHistoryItem("2", { episodeNumber: 2, episodeId: "2-2" });

    removeWatchHistoryItem("1");

    expect(readWatchHistoryEntries().map((entry) => entry.animeId)).toEqual([
      "2",
    ]);
  });

  test("clears history and playback times", () => {
    saveWatchHistoryItem("1", { episodeNumber: 1, episodeId: "1-1" });
    savePlaybackTime("1-1", { currentTime: 10, playbackPercentage: 10 });

    clearWatchHistory();

    expect(readWatchHistoryEntries()).toEqual([]);
    expect(readPlaybackTimes()).toEqual({});
  });

  test("ignores corrupt storage", async () => {
    localStorage.setItem("watch-history", "not json");
    localStorage.setItem("all_episode_times", "[]");
    await useWatchHistoryStore.persist.rehydrate();

    expect(readWatchHistoryEntries()).toEqual([]);
  });
});
