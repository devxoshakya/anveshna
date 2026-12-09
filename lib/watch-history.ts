import {
  entriesFromHistory,
  useWatchHistoryStore,
} from "@/lib/stores/watch-history";

export interface WatchHistoryItem {
  episodeNumber: number;
  episodeId: string;
  timestamp: number;
  animeTitle?: string;
  animeImage?: string;
  episodeImage?: string;
  cover?: string;
}

export type WatchHistoryInput = Omit<WatchHistoryItem, "timestamp">;

export interface PlaybackInfo {
  currentTime: number;
  playbackPercentage: number;
}

export interface WatchHistoryEntry extends WatchHistoryItem {
  animeId: string;
  playbackInfo: PlaybackInfo;
}

export function readWatchHistory() {
  return useWatchHistoryStore.getState().watchHistory;
}

export function readPlaybackTimes() {
  return useWatchHistoryStore.getState().episodeProgress;
}

export function saveWatchHistoryItem(
  animeId: string,
  item: WatchHistoryInput,
) {
  useWatchHistoryStore.getState().addToHistory(animeId, item);
}

export function savePlaybackTime(episodeId: string, info: PlaybackInfo) {
  useWatchHistoryStore.getState().updateProgress(episodeId, info);
}

export function readWatchHistoryEntries(): WatchHistoryEntry[] {
  const { watchHistory, episodeProgress } = useWatchHistoryStore.getState();
  return entriesFromHistory(watchHistory, episodeProgress);
}

export function removeWatchHistoryItem(animeId: string) {
  useWatchHistoryStore.getState().removeFromHistory(animeId);
}

export function clearWatchHistory() {
  useWatchHistoryStore.getState().clearHistory();
}
