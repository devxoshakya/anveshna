# Known E2E findings

These are real behaviors observed against the current app. Tests that depend on the correct behavior are marked `test.fixme` and skipped until the app is fixed; no app behavior was changed to make a test pass.

## 1. AI chat failure renders two assistant error messages

- Severity: medium
- Where: `hooks/useAi.ts`, `hooks/useChatController.ts`
- Repro: open `/chat`, switch to Chat mode, mock the AI request as HTTP 500, send a message.
- Actual: the transcript shows both "Sorry, I encountered an error: …" and "❌ An error occurred: … Please try again."
- Cause: `useAiChat` appends an error message and rethrows; `useChatController` catches the rethrown error and appends another message.
- Affected test: `e2e/chat.spec.ts` → "shows one error when the AI stream fails" (`test.fixme`).

## 2. Search and trending failures masquerade as empty results

- Severity: medium
- Where: `hooks/useSearchResults.ts`, `hooks/useTrendingFeed.ts`
- Repro: intercept `/api/data` for the search or trending upstream and return 500.
- Actual: `/search` shows "No Results" and `/trending` shows "No anime found for …"; neither explains that the request failed.
- Expected: an error state with a retry path.
- Affected test: `e2e/search.spec.ts` → "stops loading and stays usable when search fails" documents current behavior; `e2e/trending.spec.ts` covers the mocked empty response separately.

## 3. Trending Next page stays enabled at the end of the feed

- Severity: low
- Where: `components/trending/TrendingAnimePage.tsx`
- Repro: advance `/trending` past the last available page.
- Actual: the Next button has no disabled state or `hasNextPage` check. The feed becomes empty and the pagination controls disappear, leaving the user on an empty page with no page number.
- Expected: disable Next when there is no next page, or clamp/replace the page control.
- Affected test: none; the live pagination test only covers a valid next/previous pair.

## 4. Landing command-palette empty state is unreachable

- Severity: low
- Where: `components/landing/nav/CommandPalette.tsx`
- Repro: open the landing palette and type a query that matches no title or action.
- Actual: an `Ask Pippo about …` item is always prepended for any non-empty query, so `items.length` is never zero and the "Nothing in the library matches that" state cannot render.
- Expected: either intentionally route all misses to Pippo and remove the dead state, or allow the empty state to render for true misses.
- Affected test: `e2e/navigation.spec.ts` → "routes unmatched palette queries to Pippo" covers the current behavior.

## 5. `/watch` has two main landmarks

- Severity: low (accessibility)
- Where: `app/(shared)/watch/page.tsx` + the shared `app/(shared)/layout.tsx`
- Repro: open `/watch` and count `main` elements.
- Actual: the shared layout renders `<main>` and the watch hub page renders another `<main>` inside it.
- Expected: one main landmark per page; the page-level wrapper should be a section or div.
- Affected test: `e2e/responsive.spec.ts` → "watch hub exposes exactly one main landmark" (`test.fixme`).

## 6. Unsupported or oversized AI uploads fail silently

- Severity: low
- Where: `components/ui/ai-prompt-box.tsx`
- Repro: choose a non-image file or an image over 10 MB in Search mode.
- Actual: `processFile` only logs to the console; the file is not added and the UI gives no explanation.
- Expected: visible validation feedback.
- Affected test: none.
