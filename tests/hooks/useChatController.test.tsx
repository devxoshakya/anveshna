import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useChatController } from "@/hooks/useChatController";
import type {
  AnimeIdentificationResult,
  AnimeRecommendationResult,
} from "@/hooks/useAi";

const originalFetch = globalThis.fetch;

function textResponse(text: string) {
  const encoder = new TextEncoder();
  return {
    ok: true,
    statusText: "OK",
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(text));
        controller.close();
      },
    }),
  } as unknown as Response;
}

function jsonResponse(value: unknown, statusText = "OK") {
  return {
    ok: statusText === "OK",
    statusText,
    json: async () => value,
  } as Response;
}

function mockFetch(
  handler: (url: string, init?: RequestInit) => Promise<Response>,
) {
  globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
    handler(String(input), init)) as typeof fetch;
}

function silenceConsoleError() {
  const original = console.error;
  console.error = () => {};
  return () => {
    console.error = original;
  };
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  process.env.NEXT_PUBLIC_AI_API_URL = "http://ai.test/";
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("useChatController", () => {
  test("ignores empty messages and search mode without an image", async () => {
    let calls = 0;
    mockFetch(async () => {
      calls += 1;
      return textResponse("unexpected");
    });

    const { result } = renderHook(() => useChatController());

    await act(async () => {
      await result.current.sendMessage("   ");
      await result.current.sendMessage("find this", undefined, "search");
    });

    expect(calls).toBe(0);
    expect(result.current.messages).toEqual([]);
  });

  test("streams a chat reply and tracks the active mode", async () => {
    mockFetch(async (url) => {
      expect(url).toBe("http://ai.test/generate");
      return textResponse("Pippo says hello");
    });

    const { result } = renderHook(() => useChatController());

    await act(async () => {
      await result.current.sendMessage("hello", undefined, "chat");
    });

    expect(result.current.currentMode).toBe("chat");
    expect(result.current.messages.map((message) => message.role)).toEqual([
      "user",
      "assistant",
    ]);
    expect(result.current.messages[1].content).toBe("Pippo says hello");
    expect(result.current.isLoading).toBe(false);
  });

  test("ranks recommendations and carries them into the next chat", async () => {
    const recommendation = {
      success: true,
      recommendation: [
        {
          id: 2,
          malId: 2,
          title: { english: "Second", romaji: "Second" },
          rating: 80,
          episodes: 12,
        },
        {
          id: 1,
          malId: 1,
          title: { english: "First", romaji: "First" },
          rating: 95,
          episodes: 24,
        },
      ],
    } as unknown as AnimeRecommendationResult;
    const prompts: string[] = [];

    mockFetch(async (url, init) => {
      if (url.endsWith("/recommendation")) {
        return jsonResponse(recommendation);
      }

      prompts.push(JSON.parse(String(init?.body)).prompt);
      return textResponse("Try those");
    });

    const { result } = renderHook(() => useChatController());

    await act(async () => {
      await result.current.sendMessage("quiet fantasy", undefined, "recommendation");
    });

    const card = result.current.messages[1];
    expect(card.recommendationData).toEqual(recommendation);
    expect(card.content).toBe("");

    await act(async () => {
      await result.current.sendMessage("what next?", undefined, "chat");
    });

    expect(prompts).toHaveLength(1);
    expect(prompts[0]).toContain("Context from previous interaction");
    expect(prompts[0]).toContain("quiet fantasy");
    expect(prompts[0].indexOf("First")).toBeLessThan(prompts[0].indexOf("Second"));
    expect(result.current.currentMode).toBe("chat");
  });

  test("identifies an uploaded image and stores the anime context", async () => {
    const identification: AnimeIdentificationResult = {
      success: true,
      id: 42,
      result: {
        anilist_id: 42,
        anime: "Frieren",
        overview: "A journey",
        episodes: 28,
        genres: ["Adventure"],
        review: "Great",
        confidence: "High",
      },
    };
    const prompts: string[] = [];

    mockFetch(async (url, init) => {
      if (url.endsWith("/identify-anime")) {
        expect((init?.body as FormData).get("image")).toBeInstanceOf(File);
        return jsonResponse(identification);
      }

      prompts.push(JSON.parse(String(init?.body)).prompt);
      return textResponse("Here is more");
    });

    const { result } = renderHook(() => useChatController());
    const file = new File(["image"], "anime.png", { type: "image/png" });

    await act(async () => {
      await result.current.sendMessage("", [file], "search");
    });

    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[0].content).toBe("What anime is this?");
    expect(result.current.messages[1].animeData).toEqual(identification);

    await act(async () => {
      await result.current.sendMessage("tell me more", undefined, "chat");
    });

    expect(prompts[0]).toContain("Frieren");
    expect(prompts[0]).toContain("AniList ID: 42");
  });

  test("adds one visible error when identification fails", async () => {
    mockFetch(async () => jsonResponse({}, "Server Error"));
    const restoreConsole = silenceConsoleError();

    const { result } = renderHook(() => useChatController());
    const file = new File(["image"], "anime.png", { type: "image/png" });

    try {
      await act(async () => {
        await result.current.sendMessage("", [file], "search");
      });

      expect(result.current.messages).toHaveLength(2);
      expect(result.current.messages[1].content).toContain(
        "❌ An error occurred",
      );
      expect(result.current.isLoading).toBe(false);
    } finally {
      restoreConsole();
    }
  });
});
