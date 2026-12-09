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
  test("proxies, encodes the target URL and forwards the abort signal", async () => {
    const controller = new AbortController();
    mockApi((config) => {
      expect(config.url).toBe(
        `/api/data?url=${encodeURIComponent("https://api.test/anime?x=1")}`,
      );
      expect(config.timeout).toBe(15000);
      expect(config.signal).toBe(controller.signal);
      return { data: [] };
    });

    await expect(
      apiGet("https://api.test/anime?x=1", { signal: controller.signal }),
    ).resolves.toEqual({ data: [] });
  });

  test("does not use session storage as a cache", async () => {
    const adapter = mock(() => "value");
    mockApi(adapter);

    await apiGet("https://api.test/a");
    await apiGet("https://api.test/a");

    expect(adapter).toHaveBeenCalledTimes(2);
    expect(sessionStorage.length).toBe(0);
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
