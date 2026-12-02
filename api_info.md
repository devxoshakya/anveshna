# API usage: `/home`, `/trending`, `/search`

This document lists only the API calls made by the `/home`, `/trending`, and `/search` pages, the exact parameters sent, and the response fields those pages actually read. It does not describe returned payloads field by field, and it does not cover `/watch` or the player.

## There are no `/api/*` handlers in this repository

This Next.js app has no `app/api/**/route.ts` and no `pages/api/**`. Nothing under `/api/*` exists locally. The three pages call the external backend directly, through `NEXT_PUBLIC_BACKEND_URL`.

The paths below are the real paths reached. They are relative to that backend, not to this site.

## Shared request plumbing

Source: `hooks/useApi.ts`

- `BASE_URL`: `NEXT_PUBLIC_BACKEND_URL`, normalized to end with `/`.
- All calls are `GET` through a shared Axios instance with a `10s` timeout and an `X-API-Key` header from `NEXT_PUBLIC_API_KEY`.
- Optional proxy: if `NEXT_PUBLIC_PROXY_URL` is set, the request goes to the proxy root with `?url=<target URL>` and the target is not called directly. If it is unset, the target URL is called directly.
- Caching: successful responses are cached in `sessionStorage`, 20 entries per cache, 24-hour max age. The cache key and cache bucket differ by call (listed below). A cache hit skips the network entirely.
- Every request below is a read; none of these pages sends a request body.

## Endpoint inventory

| Page | Backend path | Method |
| --- | --- | --- |
| `/home` | `meta/anilist/trending` | GET |
| `/home` | `meta/anilist/advanced-search` (Popular) | GET |
| `/home` | `meta/anilist/advanced-search` (Top Rated) | GET |
| `/home` | `meta/anilist/advanced-search` (Top Airing) | GET |
| `/home` | `meta/anilist/advanced-search` (Upcoming) | GET |
| `/trending` | `meta/anilist/advanced-search` | GET |
| `/search` | `meta/anilist/advanced-search` | GET |

All URLs are `{BASE_URL}` + the path shown.

## `/home`

Source: `app/(shared)/home/page.tsx`

Five requests run in parallel with `Promise.all` on mount and whenever the item count or page changes.

Viewport-dependent count:

- `itemsCount = 24` when `window.innerWidth > 500`, otherwise `15`.
- `fetchCount = Math.ceil(itemsCount * 1.4)`, so `34` on desktop and `21` on mobile.

### 1. Trending grid and hero carousel

- Path: `meta/anilist/trending`
- Params:
  - `page`: current page, starts at `1`
  - `perPage`: `fetchCount` (`34` or `21`)
- Cache: bucket `Trending`, key `TrendingAnime-{page}-{perPage}`

### 2. Popular tab

- Path: `meta/anilist/advanced-search`
- Params (as constructed):
  - `type=ANIME`
  - `sort=["POPULARITY_DESC"]`
  - `page`: current page
  - `perPage`: `fetchCount`
- Cache: bucket `Popular`, key `PopularAnime-{page}-{perPage}`

### 3. Top Rated tab

- Path: `meta/anilist/advanced-search`
- Params (as constructed):
  - `type=ANIME`
  - `sort=["SCORE_DESC"]`
  - `page`: current page
  - `perPage`: `fetchCount`
- Cache: bucket `TopRated`, key `TopRatedAnime-{page}-{perPage}`

### 4. Top Airing sidebar

- Path: `meta/anilist/advanced-search`
- Params:
  - `type=ANIME`
  - `status=RELEASING`
  - `sort=["POPULARITY_DESC"]`
  - `season`: current season from the local month (`WINTER`, `SPRING`, `SUMMER`, `FALL`)
  - `year`: current year (`YYYY`)
  - `page=1`
  - `perPage=6`
- Maximum 6 items; the sidebar shows 5 on screens up to 500px wide.
- Cache: bucket `TopAiring`, key `TopAiringAnime-1-6`

### 5. Upcoming sidebar

- Path: `meta/anilist/advanced-search`
- Params:
  - `type=ANIME`
  - `status=NOT_YET_RELEASED`
  - `sort=["POPULARITY_DESC"]`
  - `season`: next season from the local month
  - `year`: current year (not next year)
  - `page=1`
  - `perPage=6`
- Maximum 6 items; the sidebar shows 5 on screens up to 500px wide.
- Cache: bucket `Upcoming`, key `UpcomingAnime-1-6`

### URL construction quirk on `/home`

The four `advanced-search` calls are assembled by string concatenation. They end with `&` and then another `?` before `page`:

```text
meta/anilist/advanced-search?type=ANIME&sort=["POPULARITY_DESC"]&?page=1&perPage=34
```

The HTTP client may percent-encode the brackets and quotes. The extra `?` is the current behavior; do not assume it is a valid standard query separator when changing this code.

### Fields `/home` actually reads

Envelope: only `results` (the array). `hasNextPage`, `currentPage`, `totalPages`, and `totalResults` are not read.

Per `results[]` item, across the hero carousel (`components/layout/home-slide.tsx`), grid card (`components/cards/CardItem.tsx`), and sidebars (`components/home/HomeCardList.tsx`):

- `id` — string, used for `/watch/{id}` links and React keys.
- `title.english` — string, required by the hero carousel filter and used as the primary title.
- `title.romaji` — string, fallback title.
- `title.userPreferred` — string, used by the sidebar for link titles and aria labels.
- `description` — string containing HTML; the carousel requires it to be non-empty and renders it with `dangerouslySetInnerHTML`.
- `cover` — string URL; hero banner. The hero carousel also requires `cover !== image`.
- `image` — string URL; poster in grid cards and sidebars.
- `coverImage` — string URL; sidebar background fallback.
- `color` — string hex color; hover title color, card type label, sidebar hover color.
- `type` — string; badge/label.
- `status` — string; status indicator.
- `releaseDate` — string; date pill.
- `currentEpisode` — number; sidebar only, shown as `current/total` when both exist and total is non-zero.
- `totalEpisodes` — number; episode count; `episodes` is accepted as a fallback in the grid card.
- `episodes` — number; fallback for `totalEpisodes`.
- `rating` — number; score pill.
- `duration` — number, minutes; hero carousel only, rendered as `{duration} mins`.

Not read on `/home`: `malId`, `alId`, `native`, `trailer`, `popularity`, `genres`, `score`.

The hero carousel silently drops any item that lacks `title.english`, lacks `description`, or has `cover === image`. The grid still renders those items.

## `/trending`

Source: `app/(shared)/trending/page.tsx` and `components/trending/TrendingAnimePage.tsx`

One request per season/year/page change.

- Path: `meta/anilist/advanced-search`
- Params:
  - `query`: omitted entirely (empty search string)
  - `page`: starts at `1`, increments with the Next button
  - `perPage=21`
  - `type=ANIME`
  - `season`: selected season, defaults to the current season; one of `WINTER`, `SPRING`, `SUMMER`, `FALL`
  - `year`: selected year, defaults to the current year; the selector offers the current year and the 47 preceding years (for 2026: `2026` down to `1979`)
  - `sort=["TRENDING_DESC"]`
- Cache: bucket `Advanced Search`, key `advancedSearch-{encoded query string}`
- `hasNextPage` is not read. The page number increments unconditionally when Next is pressed, and Previous is disabled only at page `1`.

### Fields `/trending` actually reads

Envelope: only `results`.

Each `results[]` item is rendered by `WindBreakerAnimeCard` (`components/cards/TrendingAnimeCard.tsx`), which reads:

- `id` — string/number, AniList link fallback and React key (the page uses `anime.id` as the key).
- `alId` — number, AniList link; falls back to `id`.
- `malId` — number, MyAnimeList link.
- `title.english` — primary title.
- `title.userPreferred` — title fallback.
- `title.romaji` — title fallback and the small romaji subtitle.
- `title.native` — small italic native title.
- `description` — string; HTML tags are stripped before display.
- `image` — string URL; poster, with `coverImage` as fallback.
- `type` — string; type pill.
- `releaseDate` — string; date pill, with `year` as fallback.
- `year` — number/string; only used when `releaseDate` is absent.
- `popularity` — number; formatted with `toLocaleString()`.
- `episodes` — number; episode pill, with `totalEpisodes` as fallback.
- `totalEpisodes` — number; only used as the fallback/denominator in the episode pill.
- `rating` — number; score pill, with `score` as fallback.
- `score` — number; fallback for `rating`.
- `genres` — array of strings; rendered as genre pills only when it is an array.
- `status` — string; status indicator, defaults to `"Ongoing"`.
- `duration` — number, minutes; rendered as `{duration}m`.
- `color` — string; card shadow and genre pill background.

`cover` and `trailer` are assigned to locals in that component but are not rendered.

Not read on `/trending`: `currentEpisode`, `description` is read but sanitized only by stripping tags (not by escaping), and no envelope pagination fields.

## `/search`

Source: `app/(shared)/search/page.tsx`

One request per page load; filter or query changes reset to page `1`. Page `1` fires immediately; later pages are debounced by `300ms`.

- Path: `meta/anilist/advanced-search`
- Params:
  - `query`: optional; taken from the URL and `+` is replaced with a space before sending
  - `page`: starts at `1`; incremented by the infinite-scroll trigger
  - `perPage=17`
  - `type=ANIME` (always, because this page never passes a `type` option)
  - `genres`: optional JSON array of strings, only sent when at least one genre is selected
  - `year`: optional
  - `season`: optional, one of `WINTER`, `SPRING`, `SUMMER`, `FALL`
  - `format`: optional
  - `status`: optional
  - `sort`: optional JSON array containing one sort string; defaults to `["POPULARITY_DESC"]`
- Cache: bucket `Advanced Search`, key `advancedSearch-{encoded query string}`

Parameter construction details:

- `genres` is set last, after `sort`, with `JSON.stringify` and encoded by `URLSearchParams`.
- `sort` is always sent as a one-element JSON array, for example `["POPULARITY_DESC"]`.
- The sort base comes from the URL's `sort` param with `_DESC`/`_ASC` stripped, defaulting to `POPULARITY_DESC`.
- Descending sends `${base}_DESC`.
- Ascending sends `${base}` with no suffix (the `_ASC` suffix is dropped in the request even though the URL uses `_ASC`).

### URL params `/search` reads and writes

Read on load:

- `query`
- `genres` — comma-separated string, split into `{ value, label }` entries
- `year`
- `season`
- `format`
- `status`
- `sort` — `<FIELD>_DESC` or `<FIELD>_ASC`

Written by `router.push("/search?…")` when filters change:

- preserves `query` if present
- `genres` as comma-separated values
- `year`, `season`, `format`, `status` when non-empty
- `sort` as `${base}_DESC` or `${base}_ASC`

### Fields `/search` actually reads

Envelope:

- `results` — appended page by page into the grid.
- `hasNextPage` — gates the infinite-scroll loader.

`currentPage`, `totalPages`, and `totalResults` are declared on the local `Paging` interface but never read.

Per `results[]` item, search reuses `CardItem`, so it reads exactly the same fields as the `/home` grid card:

- `id`, `image`, `color`, `title.english`, `title.romaji`, `type`, `status`, `releaseDate`, `totalEpisodes` (fallback `episodes`), `rating`.

## Field type reference

Types below describe how this app uses the values. They are not a generated schema and are not guaranteed by the backend.

| Field | Used as | Pages |
| --- | --- | --- |
| `id` | string or number, serialized into `/watch/{id}` | home, trending, search |
| `title.english` | string | home, trending, search |
| `title.romaji` | string | home, trending, search |
| `title.userPreferred` | string | home, trending |
| `title.native` | string | trending |
| `description` | string, HTML | home, trending |
| `image` | string URL | home, trending, search |
| `coverImage` | string URL | home, trending |
| `cover` | string URL | home |
| `color` | string hex | home, trending, search |
| `type` | string | home, trending, search |
| `status` | string | home, trending, search |
| `releaseDate` | string | home, trending, search |
| `year` | number or string | trending |
| `currentEpisode` | number | home |
| `totalEpisodes` | number | home, trending, search |
| `episodes` | number | home, trending, search |
| `rating` | number | home, trending, search |
| `score` | number | trending |
| `duration` | number, minutes | home, trending |
| `popularity` | number | trending |
| `genres` | string array | trending |
| `malId` | number | trending |
| `alId` | number | trending |

## Not covered here

`/watch`, `/watch/[id]`, the player, downloads, AI chat, and history pages are out of scope. Their calls (`anime/info`, `anime/servers`, `anime/sources`, skip-times, PAHE, Jikan, the AI worker) are intentionally omitted.
