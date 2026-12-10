import { beforeEach, describe, expect, test } from "bun:test";
import { usePlayerPreferencesStore } from "@/lib/stores/player-preferences";
import { useUiStore } from "@/lib/stores/ui";
import { useWatchHistoryStore } from "@/lib/stores/watch-history";

function resetPlayerPreferences() {
  usePlayerPreferencesStore.setState({
    volume: 1,
    muted: false,
    preferredQuality: "auto",
    preferredLanguage: "sub",
    preferredProvider: "hls",
    autoplay: true,
    autoSkip: false,
    autoNext: true,
  });
}

function resetWatchHistory() {
  useWatchHistoryStore.setState({ watchHistory: {}, episodeProgress: {} });
}

beforeEach(() => {
  resetPlayerPreferences();
  resetWatchHistory();
  useUiStore.setState({ theaterMode: false, playerPanelOpen: true });
  localStorage.clear();
});

describe("player preferences store", () => {
  test("updates and persists playback preferences", () => {
    usePlayerPreferencesStore.getState().setVolume(0.4, true);
    usePlayerPreferencesStore.getState().setPreferredLanguage("dub");
    usePlayerPreferencesStore.getState().setPreferredProvider("iframe");
    usePlayerPreferencesStore.getState().setPreferredQuality("1080p");
    usePlayerPreferencesStore.getState().setAutoplay(false);
    usePlayerPreferencesStore.getState().setAutoSkip(true);
    usePlayerPreferencesStore.getState().setAutoNext(false);

    const state = usePlayerPreferencesStore.getState();
    expect(state.volume).toBe(0.4);
    expect(state.muted).toBe(true);
    expect(state.preferredLanguage).toBe("dub");
    expect(state.preferredProvider).toBe("iframe");
    expect(state.preferredQuality).toBe("1080p");
    expect(state.autoplay).toBe(false);
    expect(state.autoSkip).toBe(true);
    expect(state.autoNext).toBe(false);

    const persisted = JSON.parse(
      localStorage.getItem("anveshna-player-preferences") ?? "{}",
    );
    expect(persisted.state.preferredLanguage).toBe("dub");
    expect(persisted.state.autoplay).toBe(false);
  });
});

describe("ui store", () => {
  test("toggles theater mode and the player panel", () => {
    expect(useUiStore.getState().theaterMode).toBe(false);
    expect(useUiStore.getState().playerPanelOpen).toBe(true);

    useUiStore.getState().toggleTheaterMode();
    useUiStore.getState().togglePlayerPanel();

    expect(useUiStore.getState().theaterMode).toBe(true);
    expect(useUiStore.getState().playerPanelOpen).toBe(false);
  });
});

describe("watch history store", () => {
  test("adds, updates progress, and removes entries", () => {
    const store = useWatchHistoryStore.getState();

    store.addToHistory("1", { episodeNumber: 1, episodeId: "1-1" });
    store.updateProgress("1-1", { currentTime: 60, playbackPercentage: 30 });
    store.addToHistory("2", { episodeNumber: 2, episodeId: "2-2" });

    expect(useWatchHistoryStore.getState().watchHistory["1"].episodeId).toBe(
      "1-1",
    );
    expect(
      useWatchHistoryStore.getState().episodeProgress["1-1"].currentTime,
    ).toBe(60);

    useWatchHistoryStore.getState().removeFromHistory("1");
    expect(
      useWatchHistoryStore.getState().watchHistory["1"],
    ).toBeUndefined();
    expect(
      useWatchHistoryStore.getState().watchHistory["2"],
    ).toBeDefined();
  });

  test("migrates legacy keys once", async () => {
    localStorage.setItem(
      "watch-history",
      JSON.stringify({
        1: { episodeNumber: 1, episodeId: "1-1", timestamp: 100 },
      }),
    );
    localStorage.setItem(
      "all_episode_times",
      JSON.stringify({
        "1-1": { currentTime: 42, playbackPercentage: 20 },
      }),
    );

    await useWatchHistoryStore.persist.rehydrate();

    const state = useWatchHistoryStore.getState();
    expect(state.watchHistory["1"].episodeId).toBe("1-1");
    expect(state.episodeProgress["1-1"].currentTime).toBe(42);
    expect(localStorage.getItem("watch-history")).toBeNull();
    expect(localStorage.getItem("all_episode_times")).toBeNull();
  });

  test("clears entries and legacy keys", () => {
    localStorage.setItem("watch-history", JSON.stringify({}));
    localStorage.setItem("all_episode_times", JSON.stringify({}));

    useWatchHistoryStore.getState().clearHistory();

    expect(useWatchHistoryStore.getState().watchHistory).toEqual({});
    expect(useWatchHistoryStore.getState().episodeProgress).toEqual({});
    expect(localStorage.getItem("watch-history")).toBeNull();
    expect(localStorage.getItem("all_episode_times")).toBeNull();
  });
});
