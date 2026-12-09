import { entriesFromHistory, useWatchHistoryStore } from "@/lib/stores/watch-history";
import { useShallow } from "zustand/react/shallow";
import { useMemo } from "react";

export function useWatchHistory() {
  const { watchHistory, episodeProgress, removeFromHistory, clearHistory } =
    useWatchHistoryStore(
      useShallow((state) => ({
        watchHistory: state.watchHistory,
        episodeProgress: state.episodeProgress,
        removeFromHistory: state.removeFromHistory,
        clearHistory: state.clearHistory,
      })),
    );

  const entries = useMemo(
    () => entriesFromHistory(watchHistory, episodeProgress),
    [watchHistory, episodeProgress],
  );

  return {
    entries,
    removeEntry: removeFromHistory,
    clearAll: clearHistory,
  };
}
