import { browserStorage } from "@/lib/stores/storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  PlaybackInfo,
  WatchHistoryEntry,
  WatchHistoryItem,
  WatchHistoryInput,
} from "@/lib/watch-history";

const LEGACY_HISTORY_KEY = "watch-history";
const LEGACY_TIMES_KEY = "all_episode_times";

interface WatchHistoryState {
  watchHistory: Record<string, WatchHistoryItem>;
  episodeProgress: Record<string, PlaybackInfo>;
  addToHistory: (animeId: string, item: WatchHistoryInput) => void;
  removeFromHistory: (animeId: string) => void;
  updateProgress: (episodeId: string, info: PlaybackInfo) => void;
  clearHistory: () => void;
}

function readLegacy<T>(key: string): Record<string, T> {
  if (typeof window === "undefined") return {};

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function removeLegacyKeys() {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem(LEGACY_HISTORY_KEY);
    localStorage.removeItem(LEGACY_TIMES_KEY);
  } catch {
    // Nothing to remove if the store is unavailable.
  }
}

export const useWatchHistoryStore = create<WatchHistoryState>()(
  persist(
    (set) => ({
      watchHistory: {},
      episodeProgress: {},
      addToHistory: (animeId, item) =>
        set((state) => ({
          watchHistory: {
            ...state.watchHistory,
            [animeId]: { ...item, timestamp: Date.now() },
          },
        })),
      removeFromHistory: (animeId) =>
        set((state) => {
          const watchHistory = { ...state.watchHistory };
          delete watchHistory[animeId];
          return { watchHistory };
        }),
      updateProgress: (episodeId, info) =>
        set((state) => ({
          episodeProgress: { ...state.episodeProgress, [episodeId]: info },
        })),
      clearHistory: () => {
        removeLegacyKeys();
        set({ watchHistory: {}, episodeProgress: {} });
      },
    }),
    {
      name: "anveshna-watch-history",
      version: 1,
      storage: createJSONStorage(browserStorage),
      partialize: (state) => ({
        watchHistory: state.watchHistory,
        episodeProgress: state.episodeProgress,
      }),
      // Seed the new store from the pre-Zustand localStorage records once.
      merge: (persisted, current) => {
        const legacyHistory =
          readLegacy<WatchHistoryItem>(LEGACY_HISTORY_KEY);
        const legacyProgress =
          readLegacy<PlaybackInfo>(LEGACY_TIMES_KEY);
        const saved = (persisted ?? {}) as Partial<WatchHistoryState>;

        // Migrate the pre-Zustand keys once so removing a legacy entry cannot resurrect it.
        removeLegacyKeys();

        return {
          ...current,
          ...saved,
          watchHistory: { ...legacyHistory, ...saved.watchHistory },
          episodeProgress: { ...legacyProgress, ...saved.episodeProgress },
        };
      },
    },
  ),
);

export function entriesFromHistory(
  watchHistory: Record<string, WatchHistoryItem>,
  episodeProgress: Record<string, PlaybackInfo>,
): WatchHistoryEntry[] {
  return Object.entries(watchHistory)
    .map(([animeId, item]) => ({
      animeId,
      ...item,
      playbackInfo: episodeProgress[item.episodeId] ?? {
        currentTime: 0,
        playbackPercentage: 0,
      },
    }))
    .sort((a, b) => b.timestamp - a.timestamp);
}
