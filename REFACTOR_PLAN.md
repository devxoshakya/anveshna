# REFACTOR_PLAN — scalable landing + stage architecture

Branch: `refactor/scalable-architecture` (created from `arch/scalability-review`, never merged to `main`).

## Baseline (verified before any change)

| Check | Result |
| --- | --- |
| `bun test` | 46 pass / 0 fail, 19 files |
| `bunx tsc --noEmit` | clean |
| `bun run build` | passes, 15 routes (13 static, 2 dynamic) |
| Working tree | clean at start |

## Goals and constraints

- Scalability first: feature boundaries, one responsibility per file, no barrel that drags the whole kit into the bundle.
- Preserve behavior, routing, API contracts, state, CSS cascade/specificity, animations, themes, and visual output.
- No new dependencies, no premature abstraction, no unrelated changes.
- Every phase ends with `tsc`, tests, and a production build. Regressions are fixed before the next phase.

## Priority 1 — `components/landing` (the "stage" surface)

Current problems: `LandingPage.tsx` is 850 lines mixing hero, player, Pippo, six bento tiles, interlude, shelf, CTA, and footer. Stage CSS files use camelCase (`aiStage.css`). Shared UI has dead exports. `data.ts` holds both records and demo copy.

Target structure:

```text
components/landing/
  LandingPage.tsx              # composition + JSON-LD only
  landing.css                  # kept whole: cascade-sensitive
  LandingVideo.tsx
  data/
    anime.ts                   # Anime type + catalog/shelves/episodes
    ai.ts                      # Pippo demo copy
    content.ts                 # landing copy arrays + moods
  lib/palette.ts
  nav/
    SiteNav.tsx
    CommandPalette.tsx
  sections/
    HeroSection.tsx
    PlayerSection.tsx
    PippoSection.tsx
    InterludeSection.tsx
    ShelfSection.tsx
    CtaSection.tsx
    LandingFooter.tsx
    quiet/
      QuietSection.tsx
      CollectionTile.tsx
      ContinueTile.tsx
      LanguagesTile.tsx
      MoodTile.tsx
      MetricsTile.tsx
      SourceTile.tsx
  stages/
    HeroStage.tsx / hero-stage.css
    AiStage.tsx / ai-stage.css
    WatchStage.tsx / watch-stage.css
    ContinueStage.tsx / continue-stage.css
    TonightStage.tsx / tonight-stage.css
    tokens.ts
    theme.ts
  ui/
    Reveal.tsx
    ArrowLink.tsx
    Kbd.tsx
```

Decisions:
- `landing.css` stays one file. Splitting it would change cascade order for equal-specificity rules; the user made visual preservation non-negotiable.
- Stage CSS files are renamed to kebab-case; contents unchanged.
- No index barrel for landing: imports stay explicit.
- Dead exports removed: `ArrowButton`, `ExternalArrowLink`, `Cover`, `SEASONAL`, `AnimeKey`.
- Dead CSS removed only where the selector (and all its responsive/dark variants) has zero source references.

## Priority 2 — `components/stageshow` (dead code only, no refactor)

Only 13 symbols are used by the landing. Remove everything unreachable after trimming barrels:

- whole `brands/` (SVGs + licenses), `chart`, `code`, `phone`, `ios`, `messages`
- unused motion: `Camera`, `Connector`, `Count`, `Expand`, `Fly`, `Follow`, `Popover`, `Scroll`, `States`, `Swap`, `motion/index.ts`
- unused parts: `BrandMark`, `Card`, `Check`, `Chip`, `Divider`, `Facepile`, `Menu`, `Meter`, `Pin`, `Spinner`, `Toast`, `Tooltip`, `parts/index.ts`
- unused controls: `Draft`, `Segmented`, `Slot`, `Tabs`, `Toggle`, `controls/index.ts`
- `stageshow.css` aggregator

`index.ts` is rewritten to export only: `Stage`, `Window`, `Text`, `Avatar`, `Row`, `Kbd`, `Field`, `Badge`, `Button`, `Collapse`, `Stream`, plus `Act` and `LookTokens` types.

## Priority 3 — app-wide dead surface (approved)

- Delete unreachable UI: `components/ui/{alert,bottom-right-button,breadcrumb,carousel,images-badge,pagination,skeleton,table,textarea}.tsx`, `components/skeletons/ImageSkeleton.tsx`, `components/watch/video/index.ts`.
- Remove dependencies: `@fortawesome/free-solid-svg-icons`, `@fortawesome/react-fontawesome`, `@types/swiper`, `embla-carousel-react` (only the deleted carousel used it).
- **Keep `hls.js`**: `@vidstack/react` loads it dynamically for HLS playback (`app/(shared)/watch` sources are `.m3u8`/`hlsProxyUrl`).
- Remove dead CSS selectors after the UI deletions.

## Validation gates

1. After kit pruning: `tsc`, `bun test`, `bun run build`.
2. After landing moves: `tsc`, `bun test`, `bun run build`, production server smoke test of `/` (200 + stage markers).
3. After app-wide deletion: `tsc`, `bun test`, `bun run build`.
4. Verify CSS selector counts before/after and confirm no live selector disappeared.

## Out of scope / deferred

- Splitting `Player.tsx`, `ai-prompt-box.tsx`, or `useAi.ts` (no user-visible defect; high regression risk).
- Migrating `motion` to `framer-motion` (both are installed; works today).
- Visual pixel regression tooling is not installed; validation is build + DOM smoke test, noted in the report.
