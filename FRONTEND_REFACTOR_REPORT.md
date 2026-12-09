# Frontend Refactor — API Migration & State Architecture

| | |
| --- | --- |
| Branch | `refactor/frontend-state-architecture` |
| Stack | Next.js 16.4.6 (App Router), React 19, TanStack Query 5, Zustand 5, Zod 4 |
| Scope | API contracts, independent pagination, server-state and client-state ownership |
| UI | Unchanged markup, classes, animations, responsiveness and player behavior |

## At a glance

| Check | Result |
| --- | --- |
| `bunx tsc --noEmit` | clean |
| `bun test` | 183 pass / 0 fail, 37 files |
| `bun run build` | passes, 15 routes (13 static, 2 dynamic) |
| Playwright (chromium) | watch 7/7, home 6/6, history 6/6, trending + search 6/6, navigation/responsive/api/chat 17 passed + 5 mobile-only skipped |
| Home first load | 2 requests (`/api/home` + active section) instead of one combined overfetch |
| Page change on home | exactly 1 request, unrelated sections untouched |
| Tab switched twice | 1 request, then 0 (cache hit) |
| Client-side navigation back to home | 0 requests (was 1 per mount) |

## Checkpoint 1 — API migration and independent pagination

`lib/api/anime.ts` now consumes the dedicated endpoints:

| Feature | Endpoint |
| --- | --- |
| Carousel + top-airing sidebar | `/api/home` → `data.topAiring` |
| Upcoming | `/api/home` → `data.upcoming` |
| Homepage trending | `/api/trending?view=compact&page=1&perPage=24` |
| Homepage popular / top rated | `/api/popular`, `/api/top-rated` (24 per page) |
| Seasonal trending page | `/api/trending?view=expanded&page&perPage=21&season&year` |
| Watch page | `/api/anime/:id`, `/episodes`, `/episodes/:n/streams` |

- The combined homepage fetch that requested `ceil(perPage * 1.4)` items per
  section and sliced them client-side is gone. Each section owns its page and
  its own request, so paginating trending does not touch popular or top rated.
- One `/api/home` response feeds both the carousel and the sidebar.
- Backend `pagination` metadata drives the UI; the home pagination is capped at
  10 pages (`1 / 10` maximum) as requested.
- Seasonal `season`/`year` filters are preserved on the trending page.
- Zod schemas validate every response at the API boundary.

### Contract fixes found against the live API

Validating all eight endpoints against the running backend surfaced two
discrepancies that the mocked tests had not caught:

- Anime detail responses do **not** include the compact `color` field. The
  schema required it, so every real watch page failed validation and rendered
  "Failed to load anime information".
- `data.topAiring` items do **not** include `season` (the published contract
  lists it only for expanded trending). `TopAiringAnime` is now
  `Omit<TrendingAnime, "season">`.

Both are covered by a dedicated contract test.

## Checkpoint 2 — TanStack Query

`app/providers.tsx` creates one `QueryClient` per browser session (per request
on the server) and mounts React Query Devtools in development only.

### Query keys (`lib/query/keys.ts`)

```ts
["anime", "home"]
["anime", "trending", { view, page, perPage, season, year }]
["anime", "popular", { page, perPage }]
["anime", "top-rated", { page, perPage }]
["anime", "detail", id]
["anime", "episodes", id]
["anime", "search", { query, filters, page }]
["anime", "stream", { id, episode, provider, language }]
```

### Cache policy (`lib/query/client.ts`)

| Dataset | staleTime | Notes |
| --- | ---: | --- |
| Home | 30 min | `gcTime` 30 min |
| Trending compact/expanded | 1 h | |
| Popular / top rated | 6 h | |
| Anime details | 30 min | default staleTime |
| Search | 5 min | debounced input, `useInfiniteQuery` |
| Episode lists | 2 min | |
| Stream sources | 10 min | `gcTime` 5 min, 1 retry, no focus/reconnect refetch |

Bounded retries use exponential backoff capped at 8 s; `refetchOnWindowFocus`
is off for static metadata. Backend Redis caching remains independent.

### Migrated features

- Home feed and the three independently paginated home sections.
- Dedicated seasonal trending feed.
- Anime search (infinite scroll, debounced) and navbar search preview.
- Anime details, episode lists and stream sources (one query per provider).
- Lightweight detail prefetch on card hover/focus.

`keepPreviousData` keeps the previous page visible while the next one loads.
AbortSignal flows from the query into axios for cancellation. Manual
`AbortController`/`setState`/refetch plumbing was removed from the hooks.

## Checkpoint 3 — Zustand and client state

### Stores

| Store | State | Persistence |
| --- | --- | --- |
| `lib/stores/player-preferences.ts` | volume, muted, quality, language, provider, autoplay, autoSkip, autoNext + setters | `anveshna-player-preferences` (v1) |
| `lib/stores/watch-history.ts` | watchHistory, episodeProgress, add/remove/update/clear | `anveshna-watch-history` (v1) |
| `lib/stores/ui.ts` | theaterMode, playerPanelOpen + toggles | not persisted |

- Watch history migrates the legacy `watch-history` and `all_episode_times`
  keys once, then removes them so deleted entries cannot come back.
- `lib/watch-history.ts` is now a thin facade over the store, so existing
  callers and tests keep their API.
- Player progress writes stay on Vidstack's `onTimeUpdate`, throttled to one
  write per 5 s, so the full history is not serialized on every time update.
- Persistence storage is browser-only (`lib/stores/storage.ts`); static
  generation no longer touches Node's experimental `localStorage`.
- Components subscribe to individual fields (or `useShallow` in
  `useWatchHistory`) instead of whole stores.

### State ownership

| State | Owner |
| --- | --- |
| API responses | TanStack Query |
| Playback preferences | Zustand (persisted) |
| Watch history / progress | Zustand (persisted) |
| Selected episode | URL `?ep=` |
| Home tab / section pages | page state |
| Theater mode, episode panel | UI store |
| Playback time, buffering, media lifecycle | Vidstack / player refs |
| Inputs, modals, copy feedback | React local state |

### Removed redundant state

- `serverName` / `language` page state replaced by persisted preferences (with
  a local iframe fallback override that does not overwrite the preference).
- Player's local `autoPlay` / `autoNext` / `autoSkip` state replaced by the
  preferences store; volume/mute are now restored and persisted.
- `useWatchHistory`'s local entries state and effect replaced by a store
  selector.
- Direct `localStorage` record read/write helpers in `lib/watch-history.ts`
  replaced by store actions.

## Other fixes

- Home pagination is capped at 10 pages (`1 / 10`).
- The global loader now has a 4 s safety cap and hides on `pageshow`, so a
  navigation that never commits (for example a link click racing the watch
  page's episode URL sync) cannot leave the loader over the page.
- Fixed an ambiguous Playwright locator on `/home` where live trending data
  also contained "Overgeared".

## Validation and limitations

- Unit: `bun test` — 183 pass, 0 fail, 655 expectations.
- Types/build: `bunx tsc --noEmit` clean; `bun run build` 15 routes.
- Browser: watch, home, history, trending, search, navigation, responsive,
  API proxy and chat suites pass on chromium against the live backend.
- Requests were measured with Playwright network capture (numbers above).
- Bundle size and component render counts were not measured before/after: the
  branch history has no baseline build artifact, so no honest percentage is
  reported. Client chunks total ≈657 KiB gzipped at the time of writing.
  The added runtime dependencies are `@tanstack/react-query` and `zustand`
  (devtools are development-only).
- The Playwright suites depend on the live catalog API; upstream 502s on some
  search/stream calls are external and were not treated as regressions.
