import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import axios from "axios";
import { apiGet } from "@/lib/api/client";

const originalAdapter = axios.defaults.adapter;

function mockApi(handler: (config: any) => unknown) {
  axios.defaults.adapter = (async (config: any) => ({
    data: handler(config),
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  })) as any;
}

function mockApiError(error: unknown) {
  axios.defaults.adapter = (async () => {
    throw error;
  }) as any;
}

beforeEach(() => {
  sessionStorage.clear();
});

afterEach(() => {
  axios.defaults.adapter = originalAdapter;
});

describe("apiGet", () => {
  test("proxies and encodes the target URL", async () => {
    mockApi((config) => {
      expect(config.url).toBe(
        `/api/data?url=${encodeURIComponent("https://api.test/anime?x=1")}`,
      );
      expect(config.timeout).toBe(15000);
      return { data: [] };
    });

    await expect(apiGet("https://api.test/anime?x=1")).resolves.toEqual({
      data: [],
    });
  });

  test("returns cached values without another request", async () => {
    const adapter = mock(() => ({ cached: true }));
    mockApi(adapter);

    await expect(apiGet("https://api.test/a", { cacheKey: "a" })).resolves.toEqual({
      cached: true,
    });
    await expect(apiGet("https://api.test/a", { cacheKey: "a" })).resolves.toEqual({
      cached: true,
    });

    expect(adapter).toHaveBeenCalledTimes(1);
  });

  test("refetches expired and malformed cache entries", async () => {
    sessionStorage.setItem(
      "anveshna-api:expired",
      JSON.stringify({ value: "old", timestamp: Date.now() - 2 * 86400000 }),
    );
    sessionStorage.setItem("anveshna-api:broken", "not json");
    let calls = 0;
    mockApi(() => {
      calls += 1;
      return `fresh-${calls}`;
    });

    await expect(
      apiGet("https://api.test/expired", { cacheKey: "expired" }),
    ).resolves.toBe("fresh-1");
    await expect(
      apiGet("https://api.test/broken", { cacheKey: "broken" }),
    ).resolves.toBe("fresh-2");
    expect(calls).toBe(2);
    expect(sessionStorage.getItem("anveshna-api:expired")).toContain("fresh-1");
  });

  test("does not cache requests without a cache key", async () => {
    let calls = 0;
    mockApi(() => {
      calls += 1;
      return calls;
    });

    await apiGet("https://api.test/a");
    await apiGet("https://api.test/a");

    expect(calls).toBe(2);
    expect(sessionStorage.length).toBe(0);
  });

  test("still returns data when the cache cannot be written", async () => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error("quota");
    };
    mockApi(() => "value");

    try {
      await expect(
        apiGet("https://api.test/a", { cacheKey: "a" }),
      ).resolves.toBe("value");
    } finally {
      Storage.prototype.setItem = setItem;
    }
  });

  test("converts Axios errors with status and upstream messages", async () => {
    mockApiError(
      Object.assign(new Error("boom"), {
        isAxiosError: true,
        response: { status: 503, data: { message: "down" } },
      }),
    );

    await expect(apiGet("https://api.test/a")).rejects.toThrow(
      "Request failed (503): down",
    );
  });

  test("keeps plain error messages and wraps unknown failures", async () => {
    mockApiError(new Error("plain failure"));
    await expect(apiGet("https://api.test/a")).rejects.toThrow("plain failure");

    mockApiError("not an error");
    await expect(apiGet("https://api.test/a")).rejects.toThrow(
      "Request failed",
    );
  });
});
