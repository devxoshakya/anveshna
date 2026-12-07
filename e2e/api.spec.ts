import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

function configuredApiBase() {
  const fromEnvironment = process.env.NEXT_PUBLIC_ANVESHNA_API_URL;
  if (fromEnvironment) return fromEnvironment.replace(/\/$/, "");

  try {
    const line = readFileSync(".env.local", "utf8")
      .split("\n")
      .find((entry) => entry.startsWith("NEXT_PUBLIC_ANVESHNA_API_URL="));
    return line?.slice("NEXT_PUBLIC_ANVESHNA_API_URL=".length).trim().replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

test.describe("data proxy", () => {
  test("rejects missing, malformed, non-HTTP, and disallowed URLs", async ({
    request,
  }) => {
    const cases = [
      { url: "/api/data", status: 400, message: "Missing url" },
      { url: "/api/data?url=not-a-url", status: 400, message: "Invalid url" },
      {
        url: "/api/data?url=ftp%3A%2F%2Fexample.com",
        status: 400,
        message: "Invalid protocol",
      },
      {
        url: "/api/data?url=https%3A%2F%2Fexample.com",
        status: 403,
        message: "URL not allowed",
      },
    ];

    for (const entry of cases) {
      const response = await request.get(entry.url);
      expect(response.status()).toBe(entry.status);
      await expect(response.json()).resolves.toEqual({ message: entry.message });
    }
  });

  test("proxies an allowed catalog request", async ({ request }) => {
    const base = configuredApiBase();
    test.skip(!base, "NEXT_PUBLIC_ANVESHNA_API_URL is not configured");
    if (!base) return;

    const upstream = `${base}/api/home?page=1&perPage=1`;
    const response = await request.get(
      `/api/data?url=${encodeURIComponent(upstream)}`,
    );

    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("max-age=60");
    const body = await response.json();
    expect(Array.isArray(body.data.trending)).toBe(true);
    expect(body.data.trending.length).toBeGreaterThan(0);
  });

  test("passes through an upstream 404", async ({ request }) => {
    const base = configuredApiBase();
    test.skip(!base, "NEXT_PUBLIC_ANVESHNA_API_URL is not configured");
    if (!base) return;

    const upstream = `${base}/api/definitely-not-a-route`;
    const response = await request.get(
      `/api/data?url=${encodeURIComponent(upstream)}`,
    );

    expect(response.status()).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "NOT_FOUND" },
    });
  });
});
