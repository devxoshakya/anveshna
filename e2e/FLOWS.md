# Anveshna E2E flows

Explored on the `refactor/scalable-architecture` branch against a local Next.js dev server with the live Anveshna API and a mocked AI API.

## App shape

- Next.js App Router, client-side data fetching through `/api/data`.
- No authentication, accounts, protected routes, or server actions.
- Live catalog data: home, search, trending, anime detail, episodes, streams.
- Browser-local data: watch history, playback progress, session id, home tab, episode layout, theme.
- AI calls go directly from the browser to `NEXT_PUBLIC_AI_API_URL`; tests mock `/generate`, `/recommendation`, and `/identify-anime`.
- Video playback uses Vidstack + HLS.js. Autoplay is blocked by the browser, so tests click Play before asserting progress.

## Routes

| Route | Purpose | Stable selectors |
| --- | --- | --- |
| `/` | Landing page | `heading "Anime, held in a quieter light."`, `link "Open app"`, `link "Start watching"`, `button "Search anime, genres, studios"`, command palette dialog |
| `/home` | Carousel, categories, tabs, pagination, history slider | `button "WATCH NOW"`, `button "Previous slide"`, `button "Next slide"`, category buttons, `button "TRENDING"`, `button "Next page"`, `link "Watch <title>"` |
| `/search` | Search results and filters | `combobox "Search anime"`, `combobox "Genres"`, `combobox "Year"`, `combobox "Season"`, `combobox "Type"`, `combobox "Status"`, `combobox "Sort By"`, `button "Clear filters"`, `heading` level 6 for results, `text "No Results"` |
| `/trending` | Seasonal trending feed | `heading /Trending Anime from/`, `button "Winter"`, `button "Spring"`, `button "Summer"`, `button "Fall"`, `combobox "Select year"`, `button "Previous page"`, `button "Next page"`, `text /No anime found/` |
| `/history` | Local watch history | `heading "Watch History"`, `textbox "Filter by title"`, `combobox "Sort watch history"`, `button "Clear All"`, `button "Remove from watch history"`, `link /Continue .* episode/`, empty-state text |
| `/chat` | Pippo AI | `heading "Introducing Pippo AI"`, `textbox /Upload an image|Ask for anime recommendations|Chat with Pippo AI/`, `button "Upload image"`, `button "Search mode"`, `button "Recommendation mode"`, `button "Chat mode"`, `button "Send message"` |
| `/watch` | Static watch hub | `heading "Watch anime on Anveshna."`, links to Home/Trending/Search/Chat |
| `/watch/[id]` | Episode page | `region /Video Player/`, video element, `button "Play"`, `button "Seek forward 10 seconds"`, `button "Prev"`, `button "Next"`, `textbox "Filter episodes..."`, `button "Change episode layout"`, episode buttons `EP n <title>`, `heading "1. <title>"`, `button "Share"`, `link "Download"`, `combobox "Audio"`, `combobox "Server (2)"`, `iframe` when Server 2 is selected |
| `/about` | Static content | `heading "About Anveshna"` |
| `/privacy-policy` | Static content | `heading "Privacy Policy"` |
| `/dmca-policy` | Static content | `heading "DMCA Policy"` |
| unknown route | Not found | `heading "Page not found"`, `link "Back to home"` |

## API route

`/api/data?url=...` validates and proxies allowed upstream origins.

- Missing URL -> 400
- Malformed URL -> 400
- Non-HTTP protocol -> 400
- Origin outside the allowlist -> 403
- Allowed catalog URL -> proxied response

## Flows to cover

### Navigation

- Landing `Open app` and `Start watching` open `/home`.
- Landing command palette opens with click and `Cmd+K`; filters titles; Escape closes.
- Desktop sidebar and mobile bottom dock navigate Home/Chat/Trending/Search/History.
- Search preview opens after two characters, supports arrow keys + Enter, View all, clear, and shuffle.
- Browser back/forward preserves the previous route.
- Unknown route renders the 404 page and returns home.
- Theme toggle switches the document class and survives a reload.

### Home

- Live sections load cards, carousel, categories, tabs, pagination, top-airing, and upcoming.
- Carousel next/previous changes the featured heading; Watch Now opens a watch page.
- Category opens search with the genre in the URL.
- Tabs switch the displayed grid and persist the selected tab for five minutes.
- Pagination next/previous changes the page indicator and feed.
- Seeded watch history shows the Continue Watching slider and links back to the episode.
- A failed home feed shows the error panel.

### Search

- Default results render with `sort=POPULARITY_DESC`.
- A deep link query returns matching titles.
- Type, season, year, status, and sort filters update the URL and results.
- Clear filters resets the URL and results.
- A nonsensical query shows `No Results`.
- Infinite scrolling loads the next page when more results exist.
- A failed request stops loading and leaves a usable page.

### Trending

- Current season and year load a populated feed.
- Season and year changes update the heading and feed.
- Next/previous pagination updates the page indicator.
- An empty response shows the empty state.

### History

- Fresh storage shows the empty state and Browse Anime link.
- Seeded entries render cards with episode number and Play link.
- Title filtering hides non-matching entries and shows the filtered empty state.
- Sort by title changes card order.
- Remove deletes one entry; Clear All confirms and empties history.
- Visiting a watch page adds that anime to history.

### Chat

- Placeholder copy and mode controls are visible.
- Search mode requires an image; typing text shows the warning and keeps Send disabled.
- Switching to Chat mode enables Send and changes the textarea placeholder.
- Streamed chat response renders the user message and assistant answer.
- Send is disabled while a response is in flight.
- Recommendation mode renders the recommendation heading and cards.
- Image identification renders the identified anime card.
- AI failure renders an error without leaving a stuck loading state.

### Watch

- `/watch/[id]` without `ep` redirects to `?ep=1`.
- Metadata, episode list, audio/server selectors, download, share, related, and recommended sections render.
- Real HLS playback loads a video element with a duration; clicking Play advances `currentTime`.
- Episode selection updates the URL, heading, player title, and history.
- Prev/Next episode controls move between episodes.
- Episode filtering narrows the list.
- Layout control cycles list/grid/image list.
- Server 2 switches to the MegaPlay iframe.
- Share copies the current URL.
- A failed detail request shows the error page and return-home link.

### Responsive and accessibility basics

- Mobile project: bottom dock, mobile search toggle, stacked layout, and no horizontal overflow on key routes.
- Key pages expose one main heading, accessible names for filters and icon buttons, and no missing image alt text on critical pages.

## Bugs found during exploration

Real findings, reproductions, and the tests that intentionally skip pending a fix are tracked in [`BUGS.md`](./BUGS.md).
