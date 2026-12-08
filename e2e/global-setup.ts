import { readFileSync } from "node:fs";

function configuredApiBase() {
  const fromEnvironment = process.env.NEXT_PUBLIC_ANVESHNA_API_URL;
  if (fromEnvironment) return fromEnvironment.replace(/\/$/, "");

  try {
    const line = readFileSync(".env.local", "utf8")
      .split("\n")
      .find((entry) => entry.startsWith("NEXT_PUBLIC_ANVESHNA_API_URL="));
    return line
      ?.slice("NEXT_PUBLIC_ANVESHNA_API_URL=".length)
      .trim()
      .replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

const warmPaths = [
  "/api/trending?page=1&perPage=21",
  "/api/trending?page=2&perPage=21",
  "/api/search?page=1&perPage=17",
  "/api/search?q=naruto&page=1&perPage=17&sort=POPULARITY_DESC",
  "/api/search?q=naruto&page=2&perPage=17&sort=POPULARITY_DESC",
  "/api/anime/212888",
  "/api/anime/212888/episodes?provider=megaplay&probe=false",
  "/api/anime/212888/episodes/1/streams?provider=megaplay&type=sub",
  "/api/anime/212888/episodes/2/streams?provider=megaplay&type=sub",
];

export default async function globalSetup() {
  const base = configuredApiBase();
  if (!base) {
    console.warn("Skipping live catalog warm-up: API URL is not configured.");
    return;
  }

  for (const path of warmPaths) {
    const started = Date.now();
    try {
      const response = await fetch(`${base}${path}`, {
        signal: AbortSignal.timeout(120_000),
      });
      await response.text();
      console.log(
        `Live catalog warm-up: ${path} ${response.status} (${Date.now() - started}ms)`,
      );
    } catch (error) {
      console.warn(`Live catalog warm-up failed for ${path}:`, error);
    }
  }
}
