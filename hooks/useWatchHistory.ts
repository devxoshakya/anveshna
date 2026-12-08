import {
  clearWatchHistory,
  readWatchHistoryEntries,
  removeWatchHistoryItem,
  type WatchHistoryEntry,
} from "@/lib/watch-history";
import { useCallback, useEffect, useState } from "react";

export function useWatchHistory() {
  const [entries, setEntries] = useState<WatchHistoryEntry[]>([]);

  useEffect(() => {
    setEntries(readWatchHistoryEntries());
  }, []);

  const removeEntry = useCallback((animeId: string) => {
    removeWatchHistoryItem(animeId);
    setEntries(readWatchHistoryEntries());
  }, []);

  const clearAll = useCallback(() => {
    clearWatchHistory();
    setEntries([]);
  }, []);

  return { entries, removeEntry, clearAll };
}
