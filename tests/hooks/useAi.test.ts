import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook, waitFor } from "@testing-library/react";
import {
  clearSessionId,
  generateAiText,
  getSessionId,
  identifyAnimeFromImage,
  useAiChat,
  useAnimeIdentification,
  useAnimeRecommendation,
  type AnimeIdentificationResult,
  type AnimeRecommendationResult,
} from "@/hooks/useAi";

const originalFetch = globalThis.fetch;
const DAY = 24 * 60 * 60 * 1000;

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

function delayedTextResponse(chunks: string[], delay = 60) {
  const encoder = new TextEncoder();
  return {
    ok: true,
    statusText: "OK",
    body: new ReadableStream<Uint8Array>({
      async start(controller) {
        for (const chunk of chunks) {
          controller.enqueue(encoder.encode(chunk));
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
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

function silenceConsole(method: "log" | "error") {
  const original = console[method];
  console[method] = () => {};
  return () => {
    console[method] = original;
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

describe("AI sessions", () => {
  test("reuses a session younger than 24 hours", () => {
    localStorage.setItem("ai-chat-session-id", "session-existing");
    localStorage.setItem("ai-chat-session-timestamp", String(Date.now()));

    expect(getSessionId()).toBe("session-existing");
  });

  test("creates and stores a new session when none exists", () => {
    const session = getSessionId();

    expect(session).toMatch(/^session-\d+-[a-z0-9]+$/);
    expect(localStorage.getItem("ai-chat-session-id")).toBe(session);
    expect(Number(localStorage.getItem("ai-chat-session-timestamp"))).toBeGreaterThan(0);
  });

  test("expires an old session and clears both keys", () => {
    localStorage.setItem("ai-chat-session-id", "session-old");
    localStorage.setItem(
      "ai-chat-session-timestamp",
      String(Date.now() - DAY - 1),
    );

    const restoreConsole = silenceConsole("log");
    try {
      const session = getSessionId();

      expect(session).not.toBe("session-old");
      expect(localStorage.getItem("ai-chat-session-id")).toBe(session);
    } finally {
      restoreConsole();
    }
  });

  test("clears the stored session", () => {
    localStorage.setItem("ai-chat-session-id", "session-existing");
    localStorage.setItem("ai-chat-session-timestamp", "1");

    clearSessionId();

    expect(localStorage.getItem("ai-chat-session-id")).toBeNull();
    expect(localStorage.getItem("ai-chat-session-timestamp")).toBeNull();
  });
});

describe("generateAiText", () => {
  test("posts the prompt and session, then streams text chunks", async () => {
    let body: Record<string, unknown> | undefined;
    mockFetch(async (url, init) => {
      expect(url).toBe("http://ai.test/generate");
      body = JSON.parse(String(init?.body));
      return textResponse("Hello from Pippo");
    });

    const chunks: string[] = [];
    const result = await generateAiText("Hi", "session-1", (chunk) => {
      chunks.push(chunk);
    });

    expect(result).toBe("Hello from Pippo");
    expect(chunks.join("")).toBe("Hello from Pippo");
    expect(body).toEqual({ prompt: "Hi", sessionId: "session-1" });
  });

  test("throws when generation fails", async () => {
    mockFetch(async () => jsonResponse({}, "Server Error"));
    const restoreConsole = silenceConsole("error");

    try {
      await expect(generateAiText("Hi")).rejects.toThrow(
        "Failed to generate text: Server Error",
      );
    } finally {
      restoreConsole();
    }
  });

  test("requires the AI API URL", async () => {
    const apiUrl = process.env.NEXT_PUBLIC_AI_API_URL;
    const restoreConsole = silenceConsole("error");
    delete process.env.NEXT_PUBLIC_AI_API_URL;

    try {
      await expect(generateAiText("Hi")).rejects.toThrow(
        "NEXT_PUBLIC_AI_API_URL is not defined",
      );
    } finally {
      process.env.NEXT_PUBLIC_AI_API_URL = apiUrl;
      restoreConsole();
    }
  });

  test("rejects responses without a readable body", async () => {
    mockFetch(async () => ({ ok: true, statusText: "OK", body: null }) as unknown as Response);
    const restoreConsole = silenceConsole("error");

    try {
      await expect(generateAiText("Hi")).rejects.toThrow(
        "Response body is not readable",
      );
    } finally {
      restoreConsole();
    }
  });
});

describe("useAiChat", () => {
  test("streams a reply and updates messages", async () => {
    mockFetch(async () => textResponse("Streamed reply"));
    const { result } = renderHook(() => useAiChat());

    await waitFor(() => expect(result.current.sessionId).not.toBe(""));

    await act(async () => {
      const reply = await result.current.sendMessage("Hello");
      expect(reply).toBe("Streamed reply");
    });

    expect(result.current.messages.map((message) => message.role)).toEqual([
      "user",
      "assistant",
    ]);
    expect(result.current.messages[1].content).toBe("Streamed reply");
    expect(result.current.isLoading).toBe(false);
    expect(result.current.streamingMessageId).toBeNull();
  });

  test("throttles updates while streaming multiple chunks", async () => {
    mockFetch(async () => delayedTextResponse(["Hello ", "world"]));
    const { result } = renderHook(() => useAiChat());

    await waitFor(() => expect(result.current.sessionId).not.toBe(""));

    await act(async () => {
      await result.current.sendMessage("Hello");
    });

    expect(result.current.messages[1].content).toBe("Hello world");
  });

  test("replaces the placeholder with one error message on failure", async () => {
    mockFetch(async () => jsonResponse({}, "Bad Gateway"));
    const restoreConsole = silenceConsole("error");
    const { result } = renderHook(() => useAiChat());

    await waitFor(() => expect(result.current.sessionId).not.toBe(""));

    try {
      await act(async () => {
        await expect(result.current.sendMessage("Fail")).rejects.toThrow(
          "Failed to generate text: Bad Gateway",
        );
      });

      expect(result.current.messages).toHaveLength(2);
      expect(result.current.messages[0].role).toBe("user");
      expect(result.current.messages[1].content).toBe(
        "Sorry, I encountered an error: Failed to generate text: Bad Gateway",
      );
      expect(result.current.error).toContain("Bad Gateway");
    } finally {
      restoreConsole();
    }
  });

  test("clears and deletes messages, optionally starting a new session", async () => {
    mockFetch(async () => textResponse("Reply"));
    const { result } = renderHook(() => useAiChat());

    await waitFor(() => expect(result.current.sessionId).not.toBe(""));

    await act(async () => {
      await result.current.sendMessage("Hello");
    });

    const oldSession = result.current.sessionId;
    act(() => result.current.deleteMessage(0));
    expect(result.current.messages).toHaveLength(1);

    act(() => result.current.clearMessages(true));
    expect(result.current.messages).toEqual([]);
    expect(result.current.sessionId).not.toBe(oldSession);
  });
});

describe("useAnimeIdentification", () => {
  test("sends the uploaded image and returns a match", async () => {
    const match: AnimeIdentificationResult = {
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
    let image: FormDataEntryValue | null = null;
    mockFetch(async (url, init) => {
      expect(url).toBe("http://ai.test/identify-anime");
      image = (init?.body as FormData).get("image");
      return jsonResponse(match);
    });

    const { result } = renderHook(() => useAnimeIdentification());
    const file = new File(["image"], "anime.png", { type: "image/png" });

    await act(async () => {
      const response = await result.current.identifyAnime(file);
      expect(response).toEqual(match);
    });

    expect(image).toBeInstanceOf(File);
    expect(result.current.result).toEqual(match);
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  test("surfaces a failed identification", async () => {
    mockFetch(async () => jsonResponse({}, "Service Unavailable"));

    const { result } = renderHook(() => useAnimeIdentification());
    const file = new File(["image"], "anime.png", { type: "image/png" });

    await act(async () => {
      await expect(result.current.identifyAnime(file)).rejects.toThrow(
        "Failed to identify anime: Service Unavailable",
      );
    });

    expect(result.current.error).toContain("Service Unavailable");
    expect(result.current.result).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  test("downloads an image URL before identifying it", async () => {
    const match = {
      success: true,
      id: 7,
      result: { anime: "Test" },
    } as unknown as AnimeIdentificationResult;
    const calls: string[] = [];
    mockFetch(async (url) => {
      calls.push(url);
      if (url === "http://images.test/cover.jpg") {
        return {
          ok: true,
          blob: async () => new Blob(["image"], { type: "image/jpeg" }),
        } as Response;
      }
      return jsonResponse(match);
    });

    const { result } = renderHook(() => useAnimeIdentification());

    await act(async () => {
      const response = await result.current.identifyAnimeFromUrl(
        "http://images.test/cover.jpg",
      );
      expect(response).toEqual(match);
    });

    expect(calls).toEqual([
      "http://images.test/cover.jpg",
      "http://ai.test/identify-anime",
    ]);
  });

  test("resets the previous result", async () => {
    mockFetch(async () =>
      jsonResponse({ success: true, id: 7, result: { anime: "Test" } }),
    );
    const { result } = renderHook(() => useAnimeIdentification());

    await act(async () => {
      await result.current.identifyAnime(
        new File(["image"], "anime.png", { type: "image/png" }),
      );
    });
    act(() => result.current.reset());

    expect(result.current.result).toBeNull();
    expect(result.current.error).toBeNull();
  });

  test("reports an image URL that cannot be downloaded", async () => {
    mockFetch(async () => ({ ok: false, statusText: "Not Found" }) as unknown as Response);
    const { result } = renderHook(() => useAnimeIdentification());

    await act(async () => {
      await expect(
        result.current.identifyAnimeFromUrl("http://images.test/missing.jpg"),
      ).rejects.toThrow("Failed to fetch image from URL");
    });

    expect(result.current.error).toBe("Failed to fetch image from URL");
    expect(result.current.isLoading).toBe(false);
  });
});

describe("useAnimeRecommendation", () => {
  test("returns ranked recommendations", async () => {
    const payload = {
      success: true,
      recommendation: [{ id: 1, title: { romaji: "Show" }, rating: 90 }],
    } as unknown as AnimeRecommendationResult;
    mockFetch(async (url, init) => {
      expect(url).toBe("http://ai.test/recommendation");
      expect(JSON.parse(String(init?.body))).toEqual({ prompt: "like this" });
      return jsonResponse(payload);
    });

    const { result } = renderHook(() => useAnimeRecommendation());

    await act(async () => {
      const response = await result.current.getRecommendations("like this");
      expect(response).toEqual(payload);
    });

    expect(result.current.result).toEqual(payload);
    expect(result.current.isLoading).toBe(false);
  });

  test("surfaces recommendation errors and reset clears them", async () => {
    mockFetch(async () => jsonResponse({}, "Internal Server Error"));

    const { result } = renderHook(() => useAnimeRecommendation());

    await act(async () => {
      await expect(
        result.current.getRecommendations("anything"),
      ).rejects.toThrow("Failed to get recommendations: Internal Server Error");
    });
    expect(result.current.error).toContain("Internal Server Error");

    act(() => result.current.reset());
    expect(result.current.error).toBeNull();
    expect(result.current.result).toBeNull();
  });

  test("surfaces unsuccessful recommendation responses", async () => {
    mockFetch(async () =>
      jsonResponse({ success: false, error: "No recommendations" }),
    );
    const { result } = renderHook(() => useAnimeRecommendation());

    await act(async () => {
      await expect(
        result.current.getRecommendations("anything"),
      ).rejects.toThrow("No recommendations");
    });

    expect(result.current.error).toBe("No recommendations");
  });
});

test("identifyAnimeFromImage posts a file directly", async () => {
  const payload = {
    success: true,
    id: 1,
    result: { anime: "Test" },
  } as unknown as AnimeIdentificationResult;
  mockFetch(async (url, init) => {
    expect(url).toBe("http://ai.test/identify-anime");
    expect((init?.body as FormData).get("image")).toBeInstanceOf(File);
    return jsonResponse(payload);
  });

  await expect(
    identifyAnimeFromImage(
      new File(["image"], "anime.png", { type: "image/png" }),
    ),
  ).resolves.toEqual(payload);
});

test("identifyAnimeFromImage reports an unsuccessful match", async () => {
  mockFetch(async () => jsonResponse({ success: false, error: "No match" }));
  const restoreConsole = silenceConsole("error");

  try {
    await expect(
      identifyAnimeFromImage(
        new File(["image"], "anime.png", { type: "image/png" }),
      ),
    ).rejects.toThrow("No match");
  } finally {
    restoreConsole();
  }
});
