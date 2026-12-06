# REFACTOR_REPORT — scalable landing + stage architecture

| | |
| --- | --- |
| Date | 2026-12-06 |
| Branch | `refactor/scalable-architecture` (from `arch/scalability-review`, never merged to `main`) |
| Commits | `3e14569` plan · `72dde71` stageshow · `5ef0a4a` landing · `e98b260` app-wide dead code |
| Scope | `components/landing`, `components/stageshow`, approved app-wide dead surface |

## Results at a glance

| Check | Before | After |
| --- | --- | --- |
| `bunx tsc --noEmit` | clean | clean |
| `bun test` | 46 pass / 0 fail | 46 pass / 0 fail |
| `bun run build` | 15 routes | 15 routes |
| Detection `LandingPage.tsx` | 850 lines | 60 lines |
| Stageshow kit files | 155 | 37 |
| Landing CSS selectors not found in source | 33 | 0 |
| Unreachable app/components/hooks/lib files | 19 | 0 (only config files remain) |
| Diff since baseline | — | 171 files, +1,160 / −8,607 |

## Structural improvements

### `components/landing`

`LandingPage.tsx` is now a composition root: JSON-LD, skip link, nav, eight
sections, footer, palette. Every section owns one part of the page.

```text
components/landing/
  LandingPage.tsx              # 60-line composition root
  landing.css                  # cascade-sensitive, kept whole
  LandingVideo.tsx
  data/anime.ts                # Anime type + catalog, shelves, episodes
  data/ai.ts                   # Pippo demo copy
  data/content.ts              # landing copy arrays + moods
  lib/palette.ts              # palette event bus
  nav/SiteNav.tsx
  nav/CommandPalette.tsx
  stages/*.tsx + *.css         # five product-shot stages
  stages/tokens.ts
  stages/theme.ts
  sections/HeroSection.tsx
  sections/PlayerSection.tsx
  sections/PippoSection.tsx
  sections/InterludeSection.tsx
  sections/ShelfSection.tsx
  sections/CtaSection.tsx
  sections/LandingFooter.tsx
  sections/quiet/QuietSection.tsx
  sections/quiet/{Collection,Continue,Languages,Mood,Metrics,Source}Tile.tsx
  ui/Reveal.tsx
  ui/ArrowLink.tsx
  ui/Kbd.tsx
```

Largest remaining landing component is `HeroStage.tsx` at 527 lines; it is a
single stage script + markup, not mixed page concerns.

### `components/stageshow`

The kit was vendored wholesale. Only 13 symbols are used by the landing, so
the barrel now exposes exactly those and the unreachable modules are gone.
Removed categories:

- `brands/` (SVG brand marks + licenses), `chart`, `code`, `phone`, `ios`, `messages`
- motion: `Camera`, `Connector`, `Count`, `Expand`, `Fly`, `Follow`, `Popover`, `Scroll`, `States`, `Swap`
- parts: `BrandMark`, `Card`, `Check`, `Chip`, `Divider`, `Facepile`, `Menu`, `Meter`, `Pin`, `Spinner`, `Toast`, `Tooltip`
- controls: `Draft`, `Segmented`, `Slot`, `Tabs`, `Toggle`
- the `stageshow.css` all-styles aggregator and three internal barrels

Kept: `Stage`, `Window`, `Text`, `Avatar`, `Row`, `Kbd`, `Field`, `Badge`,
`Button`, `Collapse`, `Stream`, plus internal runtime (`act`, `clock`,
`cursor`, `ease`, `keys`, `looks`, `measure`, `reduced-motion`, `util`) and
`Roll` (used by `Button`).

## Renames and relocations

| Old | New |
| --- | --- |
| `components/landing/data.ts` | `components/landing/data/anime.ts` |
| `components/landing/stageTokens.ts` | `components/landing/stages/tokens.ts` |
| `components/landing/palette.ts` | `components/landing/lib/palette.ts` |
| `components/landing/SiteNav.tsx` | `components/landing/nav/SiteNav.tsx` |
| `components/landing/CommandPalette.tsx` | `components/landing/nav/CommandPalette.tsx` |
| `components/landing/{Hero,Ai,Watch,Continue,Tonight}Stage.tsx` | `components/landing/stages/…` |
| `heroStage.css` | `stages/hero-stage.css` |
| `aiStage.css` | `stages/ai-stage.css` |
| `watchStage.css` | `stages/watch-stage.css` |
| `continueStage.css` | `stages/continue-stage.css` |
| `tonightStage.css` | `stages/tonight-stage.css` |
| `components/landing/ui.tsx` | split into `ui/Reveal.tsx`, `ui/ArrowLink.tsx`, `ui/Kbd.tsx` |

## Removed code

- **Stageshow:** 118 files deleted (155 → 37). No behavior change.
- **Landing exports:** `ArrowButton`, `ExternalArrowLink`, `Cover`, `SEASONAL`, `AnimeKey`.
- **Landing CSS:** 33 selectors removed with every responsive/dark variant:
  - `landing.css`: `lp-nav__links`, `lp-nav__menu`, `lp-menu*`, `lp-statement*`, `lp-tile--statement`, `lp-deploy__place/steps/note` (188 → 176 selectors).
  - `hero-stage.css`: `hw-section*`, `hw-continue*`, `hw-progress*`, `hw-mini*`, `@keyframes hw-eq` (110 → 89 selectors).
- **App-wide:** `components/ui/{alert,bottom-right-button,breadcrumb,carousel,images-badge,pagination,skeleton,table,textarea}.tsx`, `components/skeletons/ImageSkeleton.tsx`, `components/watch/video/index.ts`.
- **Dependencies:** `@fortawesome/free-solid-svg-icons`, `@fortawesome/react-fontawesome`, `@types/swiper`, `embla-carousel-react`.
- **Kept:** `hls.js`. `@vidstack/react`'s HLS provider dynamically imports it; the watch page uses `.m3u8` / `hlsProxyUrl` sources. Removing it would break playback.

## Architectural decisions

1. **`landing.css` was not split.** Equal-specificity rules depend on source
   order. Splitting without visual regression tooling would risk the cascade.
   The file is one cascade unit; only dead selectors were removed.
2. **Sections + tiles, not one component per block.** Tiles are separated
   because each is a distinct product feature (collection, continue, languages,
   mood, metrics, source). Small copy is centralized in `data/content.ts`
   instead of being passed through layers.
3. **Explicit imports, no landing barrel.** Avoids re-introducing the kit
   problem where a single import drags every module and stylesheet in.
4. **Kit runtime untouched.** Only reachability was changed; stage animation,
   cursor, clock, and measurement logic are byte-identical.

## Validation performed

- `bunx tsc --noEmit` after each phase — clean.
- `bun test` after each phase — 46 pass / 0 fail, 138 expectations.
- `bun run build` after each phase — 15 routes, including static `/` and
  dynamic `/watch/[id]`.
- Production `next start` smoke test: `/`, `/about`, `/privacy-policy`,
  `/dmca-policy`, `/trending`, `/search`, `/home`, `/chat`, `/history`,
  `/watch`, `/watch/154587`, `/robots.txt`, `/sitemap.xml` all returned 200.
- Landing HTML contained all five stage markers (`hw-window`, `ai-stage`,
  `watch-stage`, `continue-stage`, `tonight-stage`).
- CSS usage scan: 0 unreferenced selectors across all six landing stylesheets
  (433 live selectors).
- Import graph scan: 0 unreachable files under `app`, `components`, `hooks`,
  `lib` (excluding build config).
- TypeScript MCP: `getDiagnostics` on `LandingPage`, `HeroStage`, and
  `SourceTile` returned no semantic errors; `fileReferences` on `data/anime.ts`
  confirmed the migrated import graph.

## Remaining limitations

- **No pixel/screenshot regression.** Playwright and a visual baseline are not
  installed. CSS changes were verified by selector reachability, cascade-order
  preservation, TypeScript, build, and production HTML — not screenshots.
- **No lint command.** The repo has no ESLint/Biome/Prettier tooling; `tsc` and
  the Next production build are the static gates.
- **Deferred high-risk files:** `watch/video/Player.tsx` (854), `ui/ai-prompt-box.tsx`
  (762), `hooks/useAi.ts` (570), `layout/SearchFilter.tsx` (451). They are
  outside the stage priority and have no current defect.
- **`landing.css` is still 3,009 lines.** A future split should land with
  screenshot regression coverage.
- **Both `motion` and `framer-motion` remain installed.** `motion/react` is
  used by the reachable AI loading component; consolidation is a separate,
  behavior-neutral migration.
- **Runtime prerequisites unchanged:** `NEXT_PUBLIC_ANVESHNA_API_URL`,
  `NEXT_PUBLIC_AI_API_URL`, optional `API_KEY`, optional `GITHUB_TOKEN`, and
  now-required `hls.js`.
