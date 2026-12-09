import { create } from "zustand";

interface UiState {
  theaterMode: boolean;
  playerPanelOpen: boolean;
  toggleTheaterMode: () => void;
  togglePlayerPanel: () => void;
}

export const useUiStore = create<UiState>()((set) => ({
  theaterMode: false,
  playerPanelOpen: true,
  toggleTheaterMode: () =>
    set((state) => ({ theaterMode: !state.theaterMode })),
  togglePlayerPanel: () =>
    set((state) => ({ playerPanelOpen: !state.playerPanelOpen })),
}));
