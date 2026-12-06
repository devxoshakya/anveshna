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

const HISTORY_KEY = "watch-history";
const TIMES_KEY = "all_episode_times";
const EMPTY_PLAYBACK: PlaybackInfo = {
  currentTime: 0,
  playbackPercentage: 0,
};

function readRecord<T>(key: string): Record<string, T> {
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

function writeRecord<T>(key: string, value: Record<string, T>) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A full or disabled store should not break playback.
  }
}

export function readWatchHistory() {
  return readRecord<WatchHistoryItem>(HISTORY_KEY);
}

export function readPlaybackTimes() {
  return readRecord<PlaybackInfo>(TIMES_KEY);
}

export function saveWatchHistoryItem(
  animeId: string,
  item: WatchHistoryInput,
) {
  const history = readWatchHistory();
  history[animeId] = { ...item, timestamp: Date.now() };
  writeRecord(HISTORY_KEY, history);
}

export function savePlaybackTime(episodeId: string, info: PlaybackInfo) {
  const times = readPlaybackTimes();
  times[episodeId] = info;
  writeRecord(TIMES_KEY, times);
}

export function readWatchHistoryEntries(): WatchHistoryEntry[] {
  const history = readWatchHistory();
  const times = readPlaybackTimes();

  return Object.entries(history)
    .map(([animeId, item]) => ({
      animeId,
      ...item,
      playbackInfo: times[item.episodeId] ?? EMPTY_PLAYBACK,
    }))
    .sort((a, b) => b.timestamp - a.timestamp);
}

export function removeWatchHistoryItem(animeId: string) {
  const history = readWatchHistory();
  delete history[animeId];
  writeRecord(HISTORY_KEY, history);
}

export function clearWatchHistory() {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(TIMES_KEY);
  } catch {
    // Nothing to clear if the store is unavailable.
  }
}
