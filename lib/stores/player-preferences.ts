import { browserStorage } from "@/lib/stores/storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface PlayerPreferencesState {
  volume: number;
  muted: boolean;
  preferredQuality: string;
  preferredLanguage: string;
  preferredProvider: string;
  autoplay: boolean;
  autoSkip: boolean;
  autoNext: boolean;
  setVolume: (volume: number, muted: boolean) => void;
  setPreferredQuality: (quality: string) => void;
  setPreferredLanguage: (language: string) => void;
  setPreferredProvider: (provider: string) => void;
  setAutoplay: (autoplay: boolean) => void;
  setAutoSkip: (autoSkip: boolean) => void;
  setAutoNext: (autoNext: boolean) => void;
}

export const usePlayerPreferencesStore = create<PlayerPreferencesState>()(
  persist(
    (set) => ({
      volume: 1,
      muted: false,
      preferredQuality: "auto",
      preferredLanguage: "sub",
      preferredProvider: "hls",
      autoplay: true,
      autoSkip: false,
      autoNext: true,
      setVolume: (volume, muted) => set({ volume, muted }),
      setPreferredQuality: (preferredQuality) => set({ preferredQuality }),
      setPreferredLanguage: (preferredLanguage) =>
        set({ preferredLanguage }),
      setPreferredProvider: (preferredProvider) =>
        set({ preferredProvider }),
      setAutoplay: (autoplay) => set({ autoplay }),
      setAutoSkip: (autoSkip) => set({ autoSkip }),
      setAutoNext: (autoNext) => set({ autoNext }),
    }),
    {
      name: "anveshna-player-preferences",
      version: 1,
      storage: createJSONStorage(browserStorage),
    },
  ),
);
