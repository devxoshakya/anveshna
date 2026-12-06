# Architecture review — anveshna

| | |
|---|---|
| Date | 2026-12-06 |
| Branch | `arch/scalability-review` @ `de77e5f` (from `origin/main`) |
| Stack | Next 16.4.6 (Turbopack) · React 19 · Bun tests |
| Build | `bun run build` — **passes** (13 static routes + 1 dynamic: `/watch/[id]`) |
| Tests | `bun test` — **22 pass / 0 fail**, 16 files |
| Visual companion | `/tmp/opencode/architecture-review-1765000000.html` |

This document expands candidates **08, 09, 10** with verified evidence and a concrete fix plan, then places them in the full 10-candidate sequence. Candidates 01–07 are summarised; their detail lives in the HTML report.

Everything below was re-checked by reading the source or inspecting the production build. No code has been changed.

---

## Verdict

The problem is not a missing layer. The codebase already has hooks, `lib/`, and shared components. The problem is that the seams are **shallow**: `useApi` exposes 20+ functions and five concerns, `Player` exposes a prop bag but hides a state machine, and `CardItem` has an implicit interface (`any`) that every caller must re-guess. Pages therefore re-implement the same decisions.

The three candidates here are small versions of the same fix:

- **08** gives “what is an anime record?” one answer instead of six.
- **09** puts metadata and failure behaviour where the router actually reads them.
- **10** makes time an input instead of a module-level global.

---

## Summary of all candidates

| # | Candidate | Strength | Effort | Depends on |
|---|---|---|---|---|
| 01 | Typed API client seam (transport / endpoints / adapters) | Strong | L | — |
| 02 | Server-side trust boundary (proxy, env schema, image allowlist) | Strong | M | — |
| 03 | One Watch session module | Strong | L | 01 |
| 04 | Split 975-line Player | Strong | L | 01 |
| 05 | Unify watch history | Strong | M | — |
| 06 | Cancellable search/feed module | Strong | M | 01 |
| 07 | Delete the dead surface | Strong | S | — |
| 08 | One media record vocabulary | Worth exploring → **Strong** after deep dive | M | 01 (types), optional |
| 09 | Real metadata / loading / error boundaries | Worth exploring → **Strong** after deep dive | M | 01 for watch metadata |
| 10 | Calendar as a pure module | Worth exploring → **Strong** after deep dive | S | — |

---

## Fix log

| # | Status | Verification |
|---|---|---|
| 01 | **Done** | `tsc` + production build |
| 02 | **Done** | live proxy: 200 allowed, 403 disallowed, 400 missing |
| 03 | **Done** | 7 session tests; `tsc` + build |
| 04 | **Done** | 4 source tests; menu extracted; `tsc` + build |
| 05 | **Done** | 5 history tests; one storage module |
| 06 | **Done** | abort wired through client + both search surfaces |
| 07 | **Done** | dead modules/exports removed; tests + build |
| 08 | **Done** | 6 media tests; 6 surfaces migrated |
| 09 | **Done** | live server: titles, canonicals, watch metadata, 404 |
| 10 | **Done** | 6 calendar tests; `tsc` clean |

All checks below were run on the final tree: `bun test` = 46 pass / 0 fail, `bunx tsc --noEmit` clean, `bun run build` succeeds.

### 01 — Typed API seam (done)

- Deleted `hooks/useApi.ts`. New `lib/api/` split into `types.ts` (media, feed, episode, stream models), `client.ts` (transport/cache/errors), `anime.ts` (six endpoints), `index.ts`.
- All callers import `@/lib/api`. `apiGet<T>` is the only data path; endpoints no longer rebuild error/cache code.
- Session cache is per endpoint key: 24 h for feeds/detail/episodes, 30 min for stream URLs (signed URLs expire sooner).
- Watch page types widened for numeric AniList ids; one documented cast bridges API ids to the existing view cards.
- **Deferred:** server-side use of the same endpoints (`apiGet` uses the browser proxy). The watch metadata layout keeps its verified server fetch.

### 02 — Server-side trust boundary (done)

- `lib/env.ts` fails fast when `NEXT_PUBLIC_ANVESHNA_API_URL` is missing.
- `app/api/data/route.ts`: GET-only proxy. Validates protocol + origin allowlist, forwards JSON, adds the optional server-only `API_KEY`, rejects unknown hosts (403) and missing/invalid URLs (400), returns 502 on upstream failure.
- Browser data requests now go through `/api/data`, so CORS proxies and `NEXT_PUBLIC_API_KEY` are no longer needed. `.env.example` documents `API_KEY`; legacy proxy env docs removed.
- `next.config.ts` image allowlist narrowed from `**` to AniList, YouTube thumbnails, TMDB, and MyAnimeList. Add a host here if the API starts returning a new image CDN.
- Verified against the real API through a production `next start`.

### 03 — Watch session module (done)

- `lib/watch/session.ts` owns the pure session rules: `isUnreleasedStatus`, `hasTrack`, `parseEpisodeNumber`, `buildEpisodes`, `resolveEpisode`.
- Watch page now calls those instead of embedding the logic. Two overlapping episode-resolution effects were merged into one, so the URL and selected episode cannot disagree.
- Detail and episode-list fetches now abort on cleanup; a fast `id` change cannot land stale data.
- Added `tests/lib/watch-session.test.ts` (7 tests: tracks, parsing, unreleased, provider list, fallback count, fallback episode).
- **Deferred:** the React state machine itself still lives in the page. Extracting a `useWatchSession` hook would move the same code without changing behaviour; the duplicated rules were the actual defect.

### 04 — Player split (done)

- `lib/player/sources.ts` owns source URL precedence, subtitle filtering, thumbnail detection, and stream-result merging.
- Player imports the module; the 40-line provider merge loop is now one call. The bottom control bar moved to `components/watch/video/PlayerMenu.tsx`.
- Player is 854 lines (was 969). The remaining bulk is Vidstack markup/styled controls; further JSX splitting is cosmetic and needs browser regression coverage.
- Added `tests/lib/player-sources.test.ts` (4 tests: URL precedence, thumbnails, subtitle filtering, merge/skip times).

### 05 — Unified watch history (done)

- `lib/watch-history.ts` is the only module that reads/writes `watch-history` and `all_episode_times`. It owns parsing, corrupt-storage fallback, save/remove/clear, and joining playback progress.
- Slider, history page, watch page, and player all use it. Removed three duplicated JSON parse/write blocks and the second set of interfaces.
- Player progress writes are throttled to once per 5 s instead of every `timeupdate`.
- Added `tests/lib/watch-history.test.ts` (5 tests: sorting, playback merge, remove, clear, corrupt data).

### 06 — Cancellable search (done)

- `apiGet` accepts an `AbortSignal`; `fetchSearchFeed` forwards it.
- SearchBox aborts the in-flight preview when the query changes, in addition to its debounce.
- Search page keeps one `AbortController` for the active request; a new filter/page aborts the previous one, and the aborted request no longer clears the newer loading state. This closes the stale-results race.

### 07 — Dead surface removed (done)

- Deleted `hooks/usePaheApi.ts`, `hooks/useCountdown.ts`, `types/streaming.ts`, `components/watch/video/IFramePLayer.tsx`, `components/layout/anime-search.tsx`, and their tests.
- Removed the dead export from `components/watch/video/index.ts`.
- `useApi` earlier carried 12 zero-importer fetchers and five unused caches; the rewrite in 01 leaves only the six live endpoints.

### 08 — One media vocabulary (done)

- `lib/media.ts` exports `MediaSummary` + `toMediaSummary(raw)`: title (object/string/missing), image/banner, year, format, status, episodes, rating, description stripping, genres, colour, ids, href, and `external`.
- Migrated `CardItem`, `SearchResultCard`, `TrendingAnimeCard`, `HomeCardList`, `SearchPreview`, and `Seasons`. The hand-written `SearchResultCard` adapter and its `Math.random()` id are gone.
- Fixed in the same pass: fake 0 ms skeleton removed; grid images lazy except the first four; `CardGrid` key no longer includes index; trending priority only on the first card; runtime Tailwind class removed; string titles no longer crash `HomeCardList`.
- `Seasons` still uses relation metadata (`relationType`, `isCurrent`) for labels/badges; the shared adapter only supplies the media fields.
- Added `tests/lib/media.test.ts` (6 tests: titles, images, year/rating/episodes, external links, HTML, missing id). Existing Seasons test still passes.

### 09 — Metadata, loading, errors (done)

- Deleted all six ignored `head.tsx` files.
- Removed the inherited root canonical. Added per-route canonicals for `/`, home, search, history, chat, watch, watch detail, trending, about, privacy, DMCA.
- Added server `layout.tsx` metadata for the client routes; `/watch/[id]` has `generateMetadata` with title, description, canonical, OG image, and a 1 h revalidate.
- Added `app/(shared)/error.tsx` (reset + home) and `app/not-found.tsx` (custom 404).
- `app/(shared)/loading.tsx` now re-exports `app/loading.tsx`; the duplicate loader is gone.
- `lib/site.ts` is the single site origin for metadata, sitemap, and robots.
- Verified against a production server: correct `<title>`/canonical on every route, real watch metadata (`Cowboy Bebop Watch Page`), and a 404 page.

### 10 — Calendar (done)

- Added `lib/calendar.ts` with `currentSeason(now)`, `nextSeason(season)`, `currentYear(now)`, `formatDate(value, style, now)`.
- Seasons now follow the industry calendar (Jan–Mar WINTER, Apr–Jun SPRING, Jul–Sep SUMMER, Oct–Dec FALL).
- Removed the module-level clock (`hooks/useTime.ts` deleted). Trending, home upcoming label, footer, and year filters read `new Date()` at call time.
- `yearOptions` is now a function; `SearchFilter` calls it per render.
- Replaced five date formatters with `formatDate` (`long`, `short`, `relative`). Date-only values parse as local midnight.
- Deleted the unused `formatDate` helper in the history page.
- Added `tests/lib/calendar.test.ts` (6 tests: all 12 months, season wrap, year, date-only, invalid input, relative labels).
- **Deferred:** `seasonYear(now, season)`. Nothing currently displays the upcoming year, so the helper would be dead code. Add it if a UI ever shows “Winter 2027”.

### Deployment notes after these changes

- Set `NEXT_PUBLIC_ANVESHNA_API_URL` in every environment; the build now fails with a clear message if it is missing.
- GitHub Actions (`.github/workflows/ci.yml`) needs that URL too. Add `NEXT_PUBLIC_ANVESHNA_API_URL` under repository Actions secrets (or switch the workflow to `vars.*`); an empty value fails the build.
- If the API ever needs a secret, set the server-only `API_KEY`; it is added by `/api/data` and never shipped to the browser.
- `/api/data` is dynamic. It proxies only allowlisted origins; do not turn it into an open proxy.
- The image allowlist is intentional. A new image host means adding it to `next.config.ts`, not widening to `**` again.

---

# 08 · One media record vocabulary

## What is actually there

Six surfaces read anime-shaped records, but each declares its own shape and fallbacks.

| Surface | Layout | Reads | Image | Loading |
|---|---|---|---|---|
| `components/cards/CardItem.tsx` | 2:3 poster grid | `anime.image`, `title.english/romaji`, `type`, `status`, `year`, `totalEpisodes/episodes`, `rating`, `color` | `<img loading="eager">` | fake 0 ms skeleton |
| `components/cards/TrendingAnimeCard.tsx` | horizontal editorial | `image/coverImage`, `cover`, `description`, `title.native`, `popularity`, `rating/score`, `malId`, `alId/id`, `duration`, `trailer` | `next/image priority` | real |
| `components/home/HomeCardList.tsx` | 5.5 rem row | `title.userPreferred/english/romaji`, `coverImage`, `format/type`, `currentEpisode`, `totalEpisodes`, `rating`, `color` | CSS background + raw `<img>` | none |
| `components/home/watch-history-slider.tsx` | 16:9 history card | history entry + playback info, not a media record | `next/image fill` | none |
| `components/layout/SearchPreview.tsx` | compact row | `title`, `year/releaseDate`, `type/format`, `totalEpisodes/episodes`, `rating`, `image` | raw `<img loading="lazy">` | real |
| `components/watch/Seasons.tsx` | 2.05:1 relation tile | `cover/image`, `title`, `year/releaseDate`, `relationType` | raw `<img loading="lazy">` | none |

`CardItem` is used in two places: `components/cards/CardGrid.tsx:80` and `components/chat/SearchResultCard.tsx:199`.

## Evidence

**The clearest proof is `SearchResultCard`, which already had to hand-write the adapter** because `CardItem`’s shape is undocumented:

```tsx
// components/chat/SearchResultCard.tsx:131-154
// Transform media data to match CardItem expected format
const cardItemData = {
  id: media?.id || result.id || Math.random(),
  title: {
    romaji: media?.title?.romaji || animeInfo.anime,
    english: media?.title?.english || animeInfo.anime,
    native: media?.title?.native || null,
    userPreferred: media?.title?.userPreferred || animeInfo.anime,
  },
  image:
    media?.image ||
    media?.coverImage?.large ||
    media?.coverImage?.medium ||
    media?.coverImage?.extraLarge,
  cover: media?.cover || media?.bannerImage || media?.image,
  color: media?.color || "#8B5CF6",
  status: media?.status || "FINISHED",
  releaseDate: media?.releaseDate || media?.seasonYear?.toString() || media?.startDate?.year?.toString(),
  totalEpisodes: animeInfo.episodes || media?.episodes || media?.totalEpisodes,
  episodes: animeInfo.episodes || media?.episodes,
  rating: media?.rating || media?.averageScore,
  type: media?.type || "TV",
};
```

Two modules now have to agree on an implicit shape, and the fallback chain is copied. `Math.random()` as an id fallback also produces unstable keys and broken links.

Other verified issues:

```tsx
// CardItem.tsx:21-27 — “loading” that ends on the next macrotask
const timer = setTimeout(() => { setLoading(false); }, 0);

// CardItem.tsx:84 — every poster in an infinite grid is eager
<img src={imageSrc} loading="eager" ... />

// TrendingAnimeCard.tsx:47 — Tailwind cannot see a runtime-built class
const genrePillBg = `bg-[${color}]`;

// TrendingAnimeCard.tsx:79 — priority on all 21 cards
<Image ... priority />

// HomeCardList.tsx:210 — crashes when title is a string, not an object
anime.title.userPreferred ||
```

```tsx
// CardGrid.tsx:80 — index in the key remounts items when order changes
<CardItem key={`${anime.id}-${index}`} anime={anime} />
```

`getMediaHref` (`lib/utils.ts:8-20`) is already a small, correct seam for link resolution. It is the one piece of shared vocabulary that exists.

## Why this is an architecture problem

- **Depth:** `CardItem` looks shallow (mostly markup) but its real interface is “an anime object with a specific, undocumented set of aliases.” Callers cannot satisfy it without reading the implementation.
- **Seam leak:** `SearchResultCard` is the canary. When a second caller must build the input by hand, the module’s interface has leaked.
- **Locality:** “what is the title/year/rating/episodes?” is answered in six files. A backend field rename becomes a six-file hunt.
- **Deletion test:** deleting any one card *moves* markup, it does not concentrate complexity. Deleting the duplicated field resolution *does* concentrate it. That is the piece worth extracting.

## Fix plan

Do **not** build one `MediaCard` with six variants. That would be a shallow god-component: the variant flag becomes the new interface. Extract the record reading, keep the layouts local.

### Step 1 — `lib/media.ts` (the deep module)

```ts
export interface MediaSummary {
  id: string | number;
  href: string;            // uses getMediaHref
  external: boolean;       // manga/novel links leave the app
  title: string;           // english → userPreferred → romaji → string title → "Untitled"
  romaji?: string;
  native?: string;
  image?: string;          // image → coverImage.large/medium/extraLarge → cover
  banner?: string;         // cover → bannerImage → image
  year?: string | number;  // year → releaseDate.slice(0, 4) → seasonYear
  format?: string;         // format → type, normalized upper-case
  status?: string;
  episodes?: number;       // totalEpisodes → episodes
  currentEpisode?: number;
  rating?: number;         // rating → score → averageScore
  popularity?: number;
  duration?: number;
  description: string;     // HTML stripped, whitespace collapsed
  color: string;           // color → var(--primary)
  genres: string[];
  malId?: string;
  anilistId?: string;
}

export function toMediaSummary(raw: unknown): MediaSummary;
```

One function, one place to change when the API shape moves. Callers stop writing `anime.title.english || ...`.

### Step 2 — optional shared primitives (only if step 1 shows repeated markup)

`components/media/PosterImage.tsx` (next/image + fallback + `sizes` + `priority`) and `components/media/MediaMeta.tsx` (year / format / episodes / rating chips). Add these only after migrating one surface; do not pre-build them.

### Step 3 — migrate call sites one PR-sized step at a time

1. `CardItem` → `toMediaSummary`. Fix the fake skeleton (show it until `onLoad`, or drop it) and eager loading (pass `priority` from `CardGrid` for `index < 4`, otherwise `loading="lazy"`).
2. `SearchResultCard` → delete the hand-written transform; pass the raw media through `toMediaSummary`.
3. `TrendingAnimeCard` → adapter; remove `genrePillBg`; priority only on the first card.
4. `HomeCardList` → adapter (fixes the string-title crash).
5. `Seasons` / `SearchPreview` → adapter for title/year/format only; keep their layouts and keyboard handling.
6. History slider stays out of scope: its data is a `WatchEntry` + playback info, not a media record. It belongs to candidate 05.

### Tests

`tests/lib/media.test.ts` with fixtures for:

- title as object, title as string, missing title;
- `image` vs `coverImage.large` vs `cover`;
- `year` vs `releaseDate` vs `seasonYear`;
- `rating` vs `score` vs `averageScore`;
- manga/novel href → external;
- HTML description stripped;
- missing id (must not use `Math.random()`; prefer `undefined` and let the caller skip).

Then one render test per migrated surface that asserts the normalized title/year appear.

### Risks / non-goals

- The adapter hides API drift by design; the trade-off is one place to update. Add fixtures so drift fails a test.
- Do not change the visual layout during migration. One concern per PR.
- `next/image` conversion for `HomeCardList` (CSS background) is optional and higher risk; leave it unless LCP demands it.

**Effort:** ~half a day for the adapter + tests; ~half a day for migrations. **Strength: Strong.**

---

# 09 · Metadata, loading, and error boundaries

## Evidence (production build, not inference)

The installed Next 16 App Router has no `head` special file. Confirmed two ways:

1. `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/` has no `head.md`; searching the docs for `head.tsx` / `head.js` returns nothing.
2. A production build was run. The emitted HTML proves the six `head.tsx` files are ignored:

| Route | Emitted `<title>` | Expected if `head.tsx` worked |
|---|---|---|
| `/home` | `Anveshna \| Watch Anime Online` | `Home \| Anveshna` |
| `/search` | `Anveshna \| Watch Anime Online` | `Search Anime \| Anveshna` |
| `/chat` | `Anveshna \| Watch Anime Online` | `HLS Anime Chat \| Anveshna` |
| `/history` | `Anveshna \| Watch Anime Online` | `Watch History \| Anveshna` |

`/watch/[id]` is dynamic (`ƒ`) and gets no per-anime metadata.

A second, worse finding from the same build: **the root canonical is inherited by every route.**

```text
home:     <link rel="canonical" href="https://anveshna.devxoshakya.xyz">
search:   <link rel="canonical" href="https://anveshna.devxoshakya.xyz">
chat:     <link rel="canonical" href="https://anveshna.devxoshakya.xyz">
history:  <link rel="canonical" href="https://anveshna.devxoshakya.xyz">
watch:    <link rel="canonical" href="https://anveshna.devxoshakya.xyz">
trending: <link rel="canonical" href="https://anveshna.devxoshakya.xyz/trending">
```

Cause: `app/layout.tsx:54` sets `alternates: { canonical: "/" }` as a root default. Every page that does not override it tells Google it is a duplicate of `/`.

Other verified facts:

- `app/(shared)/loading.tsx` is a two-line-variant copy of `app/loading.tsx` (`diff` shows only the `className` plumbing).
- `GlobalLoader.tsx:5` imports `Loader` from `@/app/loading`, so `app/loading.tsx` is both a route fallback and a component. Keep it.
- There is **no** `error.tsx` and **no** `not-found.tsx` anywhere (`find` returns 0).
- `app/(shared)/home/page.tsx:276` sets `document.title` imperatively.
- `siteUrl` is hardcoded in `app/layout.tsx:36`, `app/sitemap.ts:3`, `app/robots.ts:3`, and all six `head.tsx` files.
- Docs confirm: `metadata` / `generateMetadata` are **only supported in Server Components**; `error.tsx` must be a Client Component; `not-found.tsx` is a Server Component by default.
- Client pages that need metadata: `home`, `search`, `history`, `chat`, `watch/[id]`. Server pages can export metadata directly: `watch`, `trending`, `about`, `privacy-policy`, `dmca-policy`.

## Why this is an architecture problem

- **Locality:** route metadata lives in files the framework does not load. A reader cannot tell that `head.tsx` is dead without a build.
- **Seam:** there is no boundary between “server-owned document metadata” and “client-owned UI.” The watch page is a client component, so it cannot export `generateMetadata` at all.
- **Failure behaviour:** without an `error.tsx`, a render error escapes to the root and blanks the app. Without `not-found.tsx`, unknown routes get the framework default.
- **Deletion test:** deleting the six `head.tsx` files concentrates nothing — they already contribute nothing. Replacing them with metadata does.

## Fix plan (ordered, smallest complete change)

### 1. Delete the six `head.tsx` files

```
app/(shared)/history/head.tsx
app/(shared)/home/head.tsx
app/(shared)/search/head.tsx
app/(shared)/chat/head.tsx
app/(shared)/watch/head.tsx
app/(shared)/watch/[id]/head.tsx
```

Do this in the same PR as the replacement so there is no window with no per-route metadata.

### 2. Fix the canonical default first

Remove `alternates: { canonical: "/" }` from `app/layout.tsx`. Add canonical per route. This is independent of everything else and fixes silent SEO damage immediately.

- `/` → canonical `/` in `app/page.tsx` metadata (or a root-level page metadata export).
- Every other route → its own path.
- Verify with `bun run build` and grep the emitted HTML, not by assumption.

### 3. Static metadata for client routes via a server `layout.tsx`

This avoids splitting five pages into server wrapper + client view. A server layout may render a client page as `children`.

Add one small file per route:

```tsx
// app/(shared)/home/layout.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home",
  description: "…",
  alternates: { canonical: "/home" },
};

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

Same for `search`, `history`, `chat`. Titles use the root template (`%s | Anveshna`).

Why a layout and not a page split: fewer files, no behavioral change, and the client page keeps its `"use client"` boundary. The parent `app/(shared)/layout.tsx` being a client component does not prevent a nested server layout from exporting metadata.

### 4. Watch metadata

`app/(shared)/watch/[id]/page.tsx` is a client component, so add:

```tsx
// app/(shared)/watch/[id]/layout.tsx
import type { Metadata } from "next";

const baseUrl = process.env.NEXT_PUBLIC_ANVESHNA_API_URL?.replace(/\/$/, "");

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> },
): Promise<Metadata> {
  const { id } = await params;
  // fetch with next: { revalidate: 3600 }
  // reuse the same title/description/truncation logic that head.tsx had
  return {
    title: `${animeTitle} Watch Page`,
    description,
    alternates: { canonical: `/watch/${id}` },
    openGraph: { /* title, description, images: [image] */ },
  };
}

export default function WatchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
```

**Dependency:** `hooks/useApi.ts` starts with `"use client"`, so its `fetchAnimeDetail` cannot be called from a server component. Options:

- **Now:** inline the server fetch (same approach as the dead `head.tsx`), with `revalidate: 3600`.
- **After candidate 01:** import a server-safe `lib/api` endpoint. This is the right long-term fix and one of the reasons 01 comes before 03/04.

Cost: one server fetch per uncached watch page + the existing client fetch. Acceptable for metadata; note it in the PR. Do not try to pass server data into the client page yet — that is a larger refactor.

### 5. Add boundaries

- `app/(shared)/error.tsx` — client component, keeps the Navbar/Sidebar/Footer because it sits inside the shared layout. Use `reset()`.
- `app/not-found.tsx` — server component, links home.
- Optional `app/global-error.tsx` only if a root-layout failure must be styled; not required now.

### 6. Loading

Replace the duplicate:

```tsx
// app/(shared)/loading.tsx
export { default } from "@/app/loading";
```

Keeps the `(shared)` suspense boundary (nav stays visible) without a second loader implementation. Do not delete `app/loading.tsx`; `GlobalLoader` imports it.

### 7. Site origin

One module (`lib/site.ts`) exporting `siteUrl`, used by metadata, sitemap, robots. Remove the four hardcoded copies. This is a two-line change with real drift protection.

### Verification

1. `bun run build`.
2. Grep the emitted HTML for each route’s `<title>` and `<link rel="canonical">`.
3. Request a bad path and confirm the custom 404.
4. Temporarily throw in a shared page and confirm the error boundary keeps the nav.

### Risks

- Per-route layouts add files but no runtime cost.
- Watch metadata duplicates one API read; mitigated by revalidation.
- Season/OG images: reuse the anime cover as `openGraph.images` only if the host is in the image allowlist (candidate 02).

**Effort:** ~half a day, excluding the watch metadata dependency on 01. **Strength: Strong.**

---

# 10 · Calendar as a pure module

## The bug

`hooks/useTime.ts` freezes the clock at module evaluation:

```ts
// hooks/useTime.ts:1-9
export const date = new Date();
export const time = new Date().getTime();
export const year = new Date().getFullYear();
export const month = new Date().getMonth();
```

And the season bins are shifted one month early relative to AniList/industry seasons:

| Season | Correct months | Current code | Current months |
|---|---|---|---|
| WINTER | Jan–Mar | `month >= 11 \|\| month <= 1` | Dec–Feb |
| SPRING | Apr–Jun | `2–4` | Mar–May |
| SUMMER | Jul–Sep | `5–7` | Jun–Aug |
| FALL | Oct–Dec | `8–10` | Sep–Nov |

(`month` is 0-indexed.) So from March 1 the app already says SPRING, and from December 1 it says WINTER. The default trending season and the home “UPCOMING …” label are wrong for one month per quarter.

`getNextSeason` also ignores the year rollover: in December it returns SPRING, when the next cour is WINTER of the next year.

## Other evidence

- `useFilters.ts:38-45` computes `yearOptions` at module load from `currentYear`; a warm process across New Year keeps last year’s list.
- `TrendingAnimePage.tsx:15-20` builds `years` and the initial season at render but from module-frozen values; `page.tsx:314` labels the upcoming rail with `getNextSeason()`.
- Six date formatters with three formats and different parsing rules:
  - `WatchAnimeData.tsx:14-29` — long month, empty → `—`, parses date-only as local;
  - `MediaSource.tsx:35-50` — short month, 2-digit day;
  - `EpisodeList.tsx:18-30` — short month, appends `T00:00:00` to date-only;
  - `UnreleasedHero.tsx:3-28` — long month, year-only fallback, `TBA`;
  - `history/page.tsx:133-154` — relative “Today/Yesterday/N days ago”;
  - `Seasons.tsx` — year-only, no formatter.
- `useTime.ts` has **0% test coverage** (see `bun test` coverage output).

## Why this is an architecture problem

- **Depth:** a 35-line module with a hidden global-time dependency. It looks like a hook but is a frozen singleton.
- **Locality:** “what season is it?” is answered in `useTime`, but “which year applies?” is answered nowhere and assumed by callers.
- **Testability:** no way to test a season boundary without mocking `Date` globally. A pure `currentSeason(now)` is a table-driven test.
- **Deletion test:** deleting `useTime` would push `new Date()` into three call sites (concentrates complexity, so the module has a job) — but it should be a `lib/` module, not a frozen one.

## Fix plan

### 1. `lib/calendar.ts`

```ts
export type Season = "WINTER" | "SPRING" | "SUMMER" | "FALL";

export function currentSeason(now: Date): Season;
export function nextSeason(season: Season): Season;
export function seasonYear(now: Date, season: Season): number;
export function currentYear(now: Date): number;

export type DateStyle = "long" | "short" | "relative";
export function formatDate(
  value: string | number | Date | null | undefined,
  style?: DateStyle,
  now?: Date,
): string;
```

Rules:

- Seasons: Jan–Mar WINTER, Apr–Jun SPRING, Jul–Sep SUMMER, Oct–Dec FALL.
- `seasonYear`: if `nextSeason(currentSeason(now))` is WINTER and the current month is Oct–Dec, return `now.getFullYear() + 1`.
- Date-only strings (`YYYY-MM-DD`) parse as local midnight, never UTC, to avoid the “one day early” class of bug.
- `relative`: Today / Yesterday / `N days ago` (under 7) / locale date, using the passed `now` so tests are deterministic.

### 2. Replace `useTime`

- `app/(shared)/home/page.tsx:314` → `nextSeason(currentSeason(now))` (or a small derived value).
- `components/trending/TrendingAnimePage.tsx` → `currentSeason(new Date())`, `currentYear(new Date())`.
- `components/layout/Footer.tsx` → `currentYear(new Date())`.
- Delete `hooks/useTime.ts`. `date`, `time`, and `month` have no importers; `year` has two; `getCurrentSeason`/`getNextSeason` have three.

### 3. Year options

Turn `yearOptions` into `createYearOptions(now = new Date())` (or compute inside the component). `SearchFilter.tsx:15/413` is the only consumer. Same for the `years` array in `TrendingAnimePage`.

### 4. One date formatter

Replace the five formatting copies with `formatDate(value, "long" | "short" | "relative")`. Keep `UnreleasedHero`’s year-only fallback as a caller-side branch, not a fourth style.

### Tests — `tests/lib/calendar.test.ts`

| Case | Expectation |
|---|---|
| months 0,1,2 | WINTER, WINTER, SPRING |
| months 3,5,6 | SPRING, SPRING, SUMMER |
| months 8,9,10 | FALL, FALL, FALL |
| month 11 | FALL; next season WINTER; year + 1 |
| `2026-01-05` | Jan 5, 2026 (not Jan 4 in negative-offset timezones) |
| empty / invalid | `—` / original value |
| relative now, -1 day, -3 days, -10 days | Today / Yesterday / 3 days ago / locale date |

## Behaviour change to confirm

Fixing the bins changes what users see on March 1, June 1, September 1, and December 1 (default trending season, “UPCOMING …” label). That is the point, but it is user-visible. Confirm before shipping, and mention it in the PR description.

**Effort:** ~2–3 hours including tests. **Strength: Strong.**

---

## How 08–10 fit the other seven

- **09 wants 01.** Static metadata and boundaries are independent. Watch metadata is cleaner after `useApi` is split into a server-safe `lib/api`, because `"use client"` currently blocks server imports.
- **08 wants 01’s types.** `MediaSummary` can be defined locally now, but it should reuse the API’s `AnimeSummary` once 01 exists. Doing 08 first is still fine: the adapter is the boundary.
- **10 is independent.** No dependency on any other candidate. It is the cheapest real bug fix in the set.
- **04 (Player) and 03 (Watch session) both want 01**, same reason: their bugs are hidden behind untestable I/O.
- **05 (history) and 06 (search)** are independent and can ship in parallel.

## Recommended fix order for 08–10

1. **10 — Calendar.** Small, isolated, fixes a real one-month-per-quarter bug and removes a module-level clock. Do it first while the season change is easy to reason about.
2. **09 — Metadata/boundaries, split in two PRs:**
   - 09a: remove the invalid root canonical, delete dead `head.tsx`, add static metadata layouts for `home`/`search`/`history`/`chat`, add `watch` metadata, dedupe `loading.tsx`, add `error.tsx` + `not-found.tsx`. No API changes.
   - 09b: `watch/[id]` `generateMetadata`, after (or alongside) 01 if the server-safe API module exists; otherwise inline the fetch.
3. **08 — Media vocabulary.** Adapter + tests first, then migrate `CardItem` → `SearchResultCard` → `Trending` → `HomeCardList` → `Seasons`/`SearchPreview`.

Then the main sequence from the HTML report: **07 → 01+02 → 03/04 → 05/06**.

## Open decisions

1. **Season boundaries:** confirm the industry-correct bins (Jan–Mar WINTER) before changing user-visible defaults.
2. **Canonical strategy:** remove the root canonical and set it per route (recommended). Confirm you do not rely on the current catch-all behaviour.
3. **Media card scope:** adapter only (recommended) vs adapter + shared image/meta primitives. Start adapter-only; add primitives if the migration shows repeated markup.
4. **Watch metadata cost:** accept one extra server fetch per uncached watch page (recommended now), or defer watch metadata until candidate 01 lands.
5. **Report location:** this file is `docs/architecture-review.md`. Say if you want it kept out of git or moved.

---

## Verification log (final tree)

```text
$ bun run build
✓ Compiled successfully
✓ Generating static pages (15/15)
Route /               ○
Route /api/data       ƒ
Route /watch/[id]     ƒ

$ bunx tsc --noEmit
(no output)

$ bun test
46 pass, 0 fail, 138 expect() calls, 19 files

$ grep -o "<title>[^<]*</title>" .next/server/app/home.html
<title>Home | Anveshna</title>
$ grep -o '<link rel="canonical" href="[^"]*"' .next/server/app/home.html
<link rel="canonical" href="https://anveshna.devxoshakya.xyz/home">

$ grep home/search/chat/history titles
Home | Anveshna
Search Anime | Anveshna
HLS Anime Chat | Anveshna
Watch History | Anveshna

$ curl -s localhost:3100/watch/1 | grep title
<title>Cowboy Bebop Watch Page | Anveshna</title>

$ curl -s localhost:3100/does-not-exist
HTTP 404 + "Page not found"

$ curl -s "localhost:3100/api/data?url=<allowlisted home feed>"
HTTP 200 application/json

$ curl -s "localhost:3100/api/data?url=https://example.com/"
HTTP 403 {"message":"URL not allowed"}

$ curl -s "localhost:3100/api/data"
HTTP 400 {"message":"Missing url"}
```

The review's baseline (22 tests, inherited canonical, ignored `head.tsx`) is kept in the sections above as evidence. The final tree is on `arch/scalability-review`; the report and the code changes are uncommitted at the time of writing.
