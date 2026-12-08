import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { GET } from "@/app/api/data/route";

const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

function request(url: string | null) {
  const suffix = url === null ? "" : `?url=${encodeURIComponent(url)}`;
  return new NextRequest(`http://localhost/api/data${suffix}`);
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_ANVESHNA_API_URL = "https://api.test";
  process.env.NEXT_PUBLIC_BACKEND_URL = "not a url";
  delete process.env.API_KEY;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  process.env = { ...originalEnv };
});

describe("data proxy route", () => {
  test("rejects missing, invalid, and non-http URLs", async () => {
    let response = await GET(request(null));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: "Missing url" });

    response = await GET(request("not a url"));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: "Invalid url" });

    response = await GET(request("ftp://api.test/file"));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ message: "Invalid protocol" });
  });

  test("rejects origins outside the allowlist", async () => {
    const response = await GET(request("https://evil.test/anime"));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ message: "URL not allowed" });
  });

  test("forwards allowed requests with the server API key", async () => {
    process.env.API_KEY = "secret";
    let headers: HeadersInit | undefined;
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      expect(url).toBe("https://api.test/anime?page=1");
      headers = init?.headers;
      return new Response('{"ok":true}', {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const response = await GET(request("https://api.test/anime?page=1"));

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('{"ok":true}');
    expect(response.headers.get("content-type")).toBe("application/json");
    expect(response.headers.get("cache-control")).toBe("private, max-age=60");
    expect(headers).toEqual({
      Accept: "application/json",
      "X-API-Key": "secret",
    });
  });

  test("omits the API key when it is not configured", async () => {
    let headers: HeadersInit | undefined;
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      headers = init?.headers;
      return new Response("{}", {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    await GET(request("https://api.test/anime"));
    expect(headers).toEqual({ Accept: "application/json" });
  });

  test("returns 502 when the upstream request fails", async () => {
    globalThis.fetch = (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch;

    const response = await GET(request("https://api.test/anime"));
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({
      message: "Upstream request failed",
    });
  });
});
