import { expect, type Page } from "@playwright/test";

export const WATCH_ANIME = { id: "212888", title: "Overgeared" } as const;

export interface SeedHistoryEntry {
  animeId: string;
  animeTitle: string;
  episodeNumber: number;
  episodeId: string;
  timestamp: number;
  playback?: { currentTime: number; playbackPercentage: number };
}

export async function seedHistory(
  page: Page,
  entries: SeedHistoryEntry[],
) {
  await page.addInitScript((historyEntries) => {
    const history: Record<string, unknown> = {};
    const times: Record<string, unknown> = {};

    for (const entry of historyEntries) {
      history[entry.animeId] = {
        episodeNumber: entry.episodeNumber,
        episodeId: entry.episodeId,
        timestamp: entry.timestamp,
        animeTitle: entry.animeTitle,
        animeImage: "/placeholder-anime.jpg",
        cover: "/placeholder-anime.jpg",
      };
      times[entry.episodeId] = entry.playback ?? {
        currentTime: 0,
        playbackPercentage: 0,
      };
    }

    localStorage.setItem("watch-history", JSON.stringify(history));
    localStorage.setItem("all_episode_times", JSON.stringify(times));
  }, entries);
}

/** React Select opens from its dummy input via the keyboard. */
export async function chooseOption(
  page: Page,
  label: string,
  option: string,
) {
  const combobox = page.getByRole("combobox", { name: label });
  await combobox.focus();
  await combobox.press("ArrowDown");
  await page.getByRole("option", { name: option, exact: true }).click();
}

export async function waitForCardResults(page: Page) {
  await expect(page.getByRole("heading", { level: 6 }).first()).toBeVisible();
}

export async function openLandingPalette(page: Page) {
  const trigger = page.getByRole("button", {
    name: /Search (anime, genres, studios|the library)/,
  });
  await expect(trigger).toBeVisible();
  await trigger.click();
}

export async function openNavbarSearch(page: Page) {
  const open = page.getByRole("button", { name: "Open search" });
  if ((await open.count()) > 0) await open.click();
  const search = page.getByRole("combobox", { name: "Search anime" });
  await expect(search).toBeVisible();
  return search;
}

export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(2);
}

export async function mockApiResponse(
  page: Page,
  targetFragment: string,
  body: unknown,
  status = 200,
) {
  await page.route(
    (url) => url.pathname === "/api/data",
    async (route) => {
      const target = new URL(route.request().url()).searchParams.get("url");
      if (!target?.includes(targetFragment)) {
        await route.continue();
        return;
      }

      await route.fulfill({
        status,
        contentType: "application/json",
        body: JSON.stringify(body),
      });
    },
  );
}

export const ONE_PIXEL_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2n1cAAAAASUVORK5CYII=",
  "base64",
);
