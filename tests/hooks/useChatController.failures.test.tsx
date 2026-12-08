import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import * as useAiModule from "@/hooks/useAi";

const realUseAi = { ...useAiModule };

let useChatController: typeof import("@/hooks/useChatController").useChatController;

beforeAll(async () => {
  mock.module("@/hooks/useAi", () => ({
    ...realUseAi,
    useAnimeIdentification: () => ({
      isLoading: false,
      identifyAnime: async () => ({ success: false, error: "No match" }),
    }),
    useAnimeRecommendation: () => ({
      isLoading: false,
      getRecommendations: async () => ({
        success: false,
        recommendation: [],
      }),
    }),
  }));
  const controllerModule = new URL(
    "../../hooks/useChatController.ts?failures",
    import.meta.url,
  ).href;
  useChatController = (await import(controllerModule)).useChatController;
});

afterAll(() => mock.module("@/hooks/useAi", () => realUseAi));

describe("controller failure branches", () => {
  test("keeps an identification failure message", async () => {
    const { result } = renderHook(() => useChatController());
    const file = new File(["image"], "anime.png", { type: "image/png" });

    await act(async () => {
      await result.current.sendMessage("", [file], "search");
    });

    expect(result.current.messages[1].content).toBe("No match");
  });

  test("keeps an empty recommendation message", async () => {
    const { result } = renderHook(() => useChatController());

    await act(async () => {
      await result.current.sendMessage("nothing", undefined, "recommendation");
    });

    expect(result.current.messages[1].content).toContain(
      "Sorry, I couldn't find any recommendations",
    );
  });
});
