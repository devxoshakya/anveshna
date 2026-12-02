# Anveshna landing: jury score

Estimate, not affiliated with Awwwards. **Independent critic**, from **1 page** on **Dec 1, 2026** (production build served at `http://127.0.0.1:4400/`).

**The idea, as the critic read it:** A quiet, paper-bound home for anime. It treats streaming as a slow evening ritual through cream paper, serif display type, rust accents, real covers and scores, and proves the idea with a live app demo, an endless shelf and a mood-based shortlist.

**Critic overall: 7.25** (0.4 Design + 0.3 Usability + 0.2 Creativity + 0.1 Content)
**Jury estimate: about 8.4** (critic + 1.1, measured on two recent Sites of the Day)
**Band, from the estimate:** Site of the Day range (7.2 and up)

> The 1.1 offset comes from two award-winning sites. This page's WPO and Accessibility measurements are far below that cohort, so treat 8.4 as a ceiling, not a prediction.

| Criterion | Score | Evidence |
|---|---|---|
| **Design (40%)** | **8.0** | `d-01-hero`: a real poster. Two-line serif display with italic "quieter" in peach, a tracked eyebrow with a rule, a centred 46ch subhead, then the app window cropped by the fold. `d-08` interlude, `d-09` shelf, `d-10` CTA and `d-20` dark hero are four more distinct, composed frames. The cream/ink/rust palette, paper grain, hairline bento panels and score chips hold across 6,846 px. Dark mode is separately art-directed (`d-20` dark hero artwork, dark app window; `d-21`/`d-22`/`d-23` invert cleanly). Points held back by `d-05`/`d-21` (sixth "Airing this week" cover amputated flush at the card edge, no fade), `d-04` (placeholder cut mid-word, "…a little melanch"), and `h-04` (dead Shuffle). |
| **Usability (30%)** | **6.0** | Orientation is instant: `d-01` shows the h1, one-sentence value prop and two CTAs; the nav never moves. But the desktop header at the top (`d-00`, `d-01`) has **no search**; it appears only after scrolling (`d-02`–`d-11`), while mobile shows the icon on arrival (`m-01`). Mobile LCP is 16.3 s (`mobile.vitals.lcpMs`) and scroll is 2 fps (`mobile.scrollFps`), so the page works but feels broken on a real phone. Keyboard has 3 invisible focus stops (`keyboard.invisibleFocus`), no skip link (`skipLinkFirst: false`), and one primary control is dead on hover (`h-04`). Reduced motion is empty (`r-01`/`r-02`). |
| **Creativity (20%)** | **7.5** | The subject-specific idea is real. The hero is not a picture but a working app demo that cycles (`d-20` loading → `d-92` app loaded → `k-03` player). "The shelf that never ends" is actual AniList covers and scores (`d-09`). "Find the one that feels like tonight" turns search into a mood shortlist with one-line reasons (`d-10`). "Made slowly, with subtitles on" (`d-11`) is a line only this brand can write. It is still a known editorial-serif + browser-frame-demo language: excellent execution of a 2024–26 pattern rather than a new interaction. |
| **Content (10%)** | **7.5** | Specific, voiced copy throughout: "Some stories are better when they take their time" (`d-08`), "Slow fantasy, long memory." / "Gentle, aching, beautifully drawn." (`d-10`), 12 named subtitle languages and a 12-chip row (`d-06`), real episode titles with "12:41 left" timestamps (`d-05`). Weak points: the Pippo section (`d-03`/`d-04`) proves the AI guide with a "Connect Gemini / Bring your own key" gate and an **empty thread**; the differentiator never answers. The "8K+ / 30K+ / 44m avg. session" stats (`d-06`/`d-07`) are presented as live but unverifiable. The audit also flags 7 em/en dashes as an AI tell. |

**Weighted overall = 3.20 + 1.80 + 1.50 + 0.75 = 7.25**

## Developer areas

| Area | Score | Evidence |
|---|---|---|
| **Semantics/SEO** | **7** | audit: 0 FAIL, but `WARN heading level skips h2 -> h4` and `no valid JSON-LD`. `desktop.h1` is one real h1; title "Anveshna \| Watch Anime Online" is unique. Only `/` was crawled, so canonical/sitemap/404 are unverified; cannot earn 8. |
| **Animations/Transitions** | **6** | `d-90-a` skeleton → `d-90-b/c` loaded is a continuous transition, not a hard cut. `desktop.idleMotion: true` keeps the demo breathing. `h-01`/`h-02`/`h-03`/`h-05` change background + transform, not colour alone. `h-04` Shuffle is in `noHoverChange`, `changed: []`; the rest/hover pair differs by at most 11/255 luminance. `mobile.scrollFps.fps: 2`. |
| **Accessibility** | **4** | `a11y.serious: 2`: `aria-command-name` ×3 and `color-contrast` ×9 (#867861 on #f5eddd at 3.7:1). `keyboard.skipLinkFirst: false`; `keyboard.invisibleFocus` lists 3 stops. **`r-01-hero` renders only the backdrop: no h1, CTAs or app window. `r-02-mid` is blank cream except the header.** Under reduced motion the reveal never arrives. `reduced.hiddenText: 0` disagrees with the frames; trust the frames. |
| **WPO** | **3** | `mobile.vitals.lcpMs 16324`, `mobile.loadMs 23387`, `mobile.scrollFps 2` (733 ms worst frame). `desktop.vitals.lcpMs 5484`. Audit page **~8,818 KB**, images 8,321 KB, six covers at 531–675 KB, `/loader.png` 585 KB. Hero video files (`hero-night.webm` 4.3 MB, `.mp4` 4.1 MB) are additional. Only win: JS 273 KB gz. |
| **Responsive** | **6** | `m-01`–`m-06` are genuinely composed (hero stacks, player/shortlist/footer reflow), `overflowX: false`, `offenders: []`. But `mobile.smallTargets` includes 10×10 "Play next episode", 31×10 "Watchlist", 33×13 "API key", 49×12 "Start Frieren"; plus 2 fps scrolling. |
| **Markup/Meta-data** | **7** | audit 0 FAIL and the OG image loads; favicon/viewport present. But ~60 `img without width/height` warnings, six `target=_blank without rel=noopener`, and no JSON-LD. Not clean enough for 8. |

## Fixes, most score first

1. **WPO: the page is 8.8 MB and takes 16 s to LCP on a phone.** `mobile.vitals.lcpMs 16324`, `mobile.scrollFps 2`, audit "page weight ~8818 KB … images 8321". Serve AniList medium/small cover renditions as AVIF/WebP at display size (the six 531–675 KB covers should be under 60 KB each), lazy-load every below-fold cover and demo poster, preload only the first hero frame, and drop the 585 KB `loader.png`. Also compress or defer the 4.3 MB hero video: a 720p/1–2 MB loop or a poster-only phone variant. → WPO 3→6/7, Usability +0.5.
2. **Reduced motion ships an empty page.** `r-01-hero` shows the backdrop with no h1, CTAs or app window; `r-02-mid` is blank cream with only the nav. Under `prefers-reduced-motion`, render the final state (opacity 1, no translate) and only disable autoplay/marquee. Never gate visibility on a reveal. → Accessibility +2, Usability +0.3.
3. **Accessibility basics.** `aria-command-name` on `.watch-under-actions` and `.ai-actions` (×3) needs aria-labels. `.lp-strip__item` #867861 on #f5eddd is 3.7:1; darken to at least #6A5C46. `keyboard.skipLinkFirst: false` needs a skip link first. The three `invisibleFocus` stops ("Open the player", "Meet Pippo", "NEW The Apothecary Diaries") need the same 2 px rust ring that `k-01`–`k-04` demonstrate. → Accessibility +2, Usability +0.3.
4. **Tap targets under 24 px.** `mobile.smallTargets`: 10×10 "Play next episode", 31×10 "Watchlist", 33×13 "API key", 49×12 "Start Frieren"; the Shuffle button in `h-04-rest` is 75×22. Expand hit areas to 44×44 with transparent padding; keep the visual size. → Responsive +1, Accessibility +0.5.
5. **The Shuffle button has no hover.** `hover.noHoverChange` and `h-04` `changed: []`; the pair's max pixel delta is 11/255. Give it the `h-01` treatment (fill inversion + icon rotation) and a visible "reshuffled" state so the CTA card's main control feels alive. → Animations 6→7, Design +0.2.
6. **Desktop hides search until you scroll.** `d-00`/`d-01` have only logo, theme toggle and Open app; `d-02` onward and `m-01` show search. Keep the centred search in the header at the top, or anchor a search field in the hero next to "Start watching", so the page's primary utility is visible on arrival. → Usability +0.3, Design +0.1. *(Builder note: this was a deliberate request. If the no-search-at-rest header stands, treat this as a trade-off, not a defect.)*
7. **Pippo never answers.** `d-03` shows the "Connect Gemini / Bring your own key" gate and `d-04` an empty thread with suggestion chips. The AI guide is the differentiator, but no exchange is demonstrated. Show one real question/answer and a "Try with a demo key" path. → Content +0.5, Design +0.1.
8. **Shelf edges are amputated.** `d-05` and `d-21`: the sixth "Airing this week" cover is cut flush at the card's right edge with no fade. `d-23`: the leftmost label reads "et Evergarden" at x=0. Add a 48 px gradient mask at both edges and align the first card to the card's 24 px padding. → Design +0.2.
9. **The demo input placeholder breaks mid-word.** `d-04`: "Something quiet, with magic and a little melanch" is clipped with no ellipsis. Shorten the placeholder or apply `text-overflow: ellipsis` and reserve the send button's 48 px. → Design +0.1.
10. **Content hygiene.** audit: "7 em/en dashes in visible text (read as AI tell)"; `d-06`/`d-07`'s "8K+ / 30K+ / 44m avg. session" are unlabelled and unverifiable. Date-stamp/source them or mark the panel as a sample. Rewrite the dashes and consider the title "Anveshna — Anime, held in a quieter light" instead of "Anveshna | Watch Anime Online". → Content +0.3, SEO +0.3.
11. **Metadata gaps.** audit: no valid JSON-LD, ~60 images without width/height, six `target=_blank` without `rel=noopener`. Add WebSite/Organization JSON-LD, intrinsic dimensions or `aspect-ratio` on every cover, and `rel="noopener"` on external links. → Semantics +0.5, Markup/Meta +0.5.
12. **Footer interaction and dark contrast.** `h-06` (`changed: []`) is a footer link with no hover. In `d-22`, footer links sit very low-contrast on black. Add an underline/arrow hover and raise the dark footer link colour to at least 4.5:1. → Design/Animations +0.1.

## Builder addendum

These are concrete issues visible in the evidence but not all in the critic's ranked list:

- **m-05: mobile library labels are clipped at x=0.** The left column title reads "y x Family" (the "S" is cut) and the first card sits flush to the viewport edge. Keep the full-bleed cover art, but restore the section gutter for the labels and first column.
- **d-00/d-20: the original brown logo is low-contrast over the dark hero video.** Do not recolour it; use a small translucent paper plate or a soft light halo behind the logo only while the nav is transparent.
- **d-05/d-21: the Airing tile has a large empty lower half.** It is 440 px tall to match Continue, but its content ends after the covers. Reduce the row height or add a title/body ("This week, on your shelf.") so the tile does not read as unfinished.
- **The hero video and poster are doing double duty as the LCP element.** On a phone, show the poster and defer the video until interaction or `requestIdleCallback`; keep the autoplay loop for desktop.
- **The owner-supplied 8K+/30K+/44m metrics are not necessarily wrong.** The critic could not verify them. Add a source/date label rather than deleting them.

## Measured

- **Mobile:** LCP **16.3 s**, CLS **0.003**, load **23.4 s**, scroll **2 fps** (worst frame **733 ms**), 8 small targets, no horizontal overflow.
- **Desktop:** LCP **5.5 s**, CLS **0.003**, scroll **14 fps** headless software GPU (treat as a floor); hero stays in motion (`idleMotion: true`).
- **Axe:** 2 serious violation types: `aria-command-name` ×3, `color-contrast` ×9; 33 contrast checks need review.
- **Keyboard:** skip link absent; focus rings are visible on `k-01`–`k-04`; 3 invisible focus stops.
- **Reduced motion:** `r-01`/`r-02` are effectively empty despite `reduced.hiddenText: 0`; the frames are the reliable evidence.
- **Hover:** `h-01`, `h-02`, `h-03`, `h-05` move; `h-04` Shuffle and `h-06` footer link do not. Pairs were captured manually because the automated pass lost React-rendered targets while the animated nav/hero re-rendered.
- **Audit:** 0 FAIL, 126 WARN; page weight **~8.8 MB** (images **8.3 MB**, JS **273 KB gz**, CSS **48 KB gz**, fonts **138 KB**); six images over 500 KB; ~60 images without dimensions; six `target=_blank` without `rel=noopener`; no valid JSON-LD.

Not scored: how the motion actually feels, sound, and states that stills cannot show. This run covers the landing page only; dark-mode frames `d-20`–`d-23` were added manually, and the inner app page reached by `d-90`–`d-92` is transition evidence only.
