"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Clapperboard,
  CornerDownLeft,
  Flame,
  History,
  Home,
  MessageCircle,
  Search,
} from "lucide-react";
import { LIBRARY, TRENDING } from "../data/anime";
import { PALETTE_EVENT } from "../lib/palette";

type Item = {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: typeof Home;
  section: "Ask Pippo" | "Go to" | "Titles";
};

const ACTIONS: Item[] = [
  {
    id: "home",
    label: "Home",
    hint: "Your evening shelf",
    href: "/home",
    icon: Home,
    section: "Go to",
  },
  {
    id: "search",
    label: "Search anime",
    hint: "Titles, studios, genres",
    href: "/search?sort=POPULARITY_DESC&type=ANIME",
    icon: Search,
    section: "Go to",
  },
  {
    id: "trending",
    label: "Trending now",
    hint: "What everyone is watching",
    href: "/trending",
    icon: Flame,
    section: "Go to",
  },
  {
    id: "history",
    label: "Watch history",
    hint: "Pick up where you left off",
    href: "/history",
    icon: History,
    section: "Go to",
  },
  {
    id: "pippo",
    label: "Pippo",
    hint: "Ask for a mood, not a genre",
    href: "/chat",
    icon: MessageCircle,
    section: "Go to",
  },
];

const MOODS = [
  {
    label: "quiet fantasy",
    query: "Something quiet, with magic and a little melancholy.",
  },
  { label: "comfort watch", query: "A comfort watch for a rainy evening." },
  {
    label: "a good cry",
    query: "Something that will make me cry, gently.",
  },
  {
    label: "high energy",
    query: "High energy, beautiful animation, no filler.",
  },
];

const TITLE_ITEMS: Item[] = LIBRARY.map((anime) => ({
  id: `anime-${anime.key}`,
  label: anime.title,
  hint: `${anime.type} · ${anime.year} · ★ ${anime.score}`,
  href: `/watch/${anime.id}`,
  icon: Clapperboard,
  section: "Titles",
}));

export function CommandPalette() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  const show = useCallback((next?: string) => {
    setQuery(next ?? "");
    setActive(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ query?: string }>).detail;
      show(detail?.query);
    };
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((v) => {
          if (v) {
            setQuery("");
            setActive(0);
          }
          return !v;
        });
        return;
      }
      if (event.key === "/" && !typing) {
        event.preventDefault();
        show();
      }
      if (event.key === "Escape") close();
    };

    window.addEventListener(PALETTE_EVENT, onEvent);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(PALETTE_EVENT, onEvent);
      window.removeEventListener("keydown", onKey);
    };
  }, [close, show]);

  useEffect(() => {
    if (!open) return;
    returnFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(id);
      const target = returnFocus.current;
      if (target?.isConnected) target.focus();
      returnFocus.current = null;
    };
  }, [open]);

  // Keep Tab inside the dialog and hand focus back to the opener on close.
  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const focusable = Array.from(
      panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((node) => node.getClientRects().length > 0);
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const items = useMemo<Item[]>(() => {
    const q = query.trim().toLowerCase();
    const matchedActions = ACTIONS.filter((item) =>
      `${item.label} ${item.hint}`.toLowerCase().includes(q),
    );
    const source = q ? LIBRARY : TRENDING;
    const matchedTitles = source
      .filter((anime) =>
        q
          ? `${anime.title} ${anime.genres.join(" ")} ${anime.type}`
              .toLowerCase()
              .includes(q)
          : true,
      )
      .slice(0, q ? 5 : 5)
      .map((anime) => TITLE_ITEMS.find((item) => item.id === `anime-${anime.key}`)!);

    const ask: Item[] = q
      ? [
          {
            id: "ask",
            label: `Ask Pippo about “${query.trim()}”`,
            hint: "Mood-first recommendations, no spoilers",
            href: "/chat",
            icon: MessageCircle,
            section: "Ask Pippo",
          },
        ]
      : [];

    return [...ask, ...matchedActions, ...matchedTitles];
  }, [query]);

  useEffect(() => {
    setActive((index) => Math.min(index, Math.max(items.length - 1, 0)));
  }, [items.length]);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = useCallback(
    (item: Item | undefined) => {
      if (!item) return;
      close();
      router.push(item.href);
    },
    [close, router],
  );

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % Math.max(items.length, 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(
        (index) => (index - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1),
      );
    }
    if (event.key === "Enter") {
      event.preventDefault();
      go(items[active]);
    }
  };

  let lastSection = "";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="lp-palette"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <motion.div
            ref={panelRef}
            className="lp-palette__panel"
            role="dialog"
            onKeyDown={trapFocus}
            aria-modal="true"
            aria-label="Search Anveshna"
            initial={reduced ? false : { opacity: 0, y: -14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="lp-palette__field">
              <Search size={17} strokeWidth={1.8} aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                onKeyDown={onKeyDown}
                placeholder="Search a title, a studio, or a feeling…"
                aria-label="Search a title, a studio, or a feeling"
                autoComplete="off"
                spellCheck={false}
              />
              <kbd className="lp-kbd">esc</kbd>
            </div>

            <div className="lp-palette__list" ref={listRef}>
              {items.length === 0 && (
                <div className="lp-palette__empty">
                  <span>Nothing in the library matches that.</span>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      router.push("/chat");
                    }}
                  >
                    Ask Pippo instead
                  </button>
                </div>
              )}

              {items.map((item, index) => {
                const section = item.section !== lastSection ? item.section : null;
                lastSection = item.section;
                const Icon = item.icon;
                return (
                  <div key={item.id}>
                    {section && (
                      <div className="lp-palette__label">{section}</div>
                    )}
                    <button
                      type="button"
                      className="lp-palette__item"
                      data-active={index === active || undefined}
                      data-index={index}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => go(item)}
                    >
                      <span className="lp-palette__icon">
                        <Icon size={15} strokeWidth={1.8} />
                      </span>
                      <span className="lp-palette__copy">
                        <span className="lp-palette__name">{item.label}</span>
                        <span className="lp-palette__hint">{item.hint}</span>
                      </span>
                      <CornerDownLeft
                        size={13}
                        strokeWidth={1.8}
                        className="lp-palette__enter"
                        aria-hidden
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="lp-palette__moods">
              <span className="lp-palette__moods-label">Try a mood</span>
              {MOODS.map((mood) => (
                <button
                  key={mood.label}
                  type="button"
                  onClick={() => {
                    setQuery(mood.query);
                    setActive(0);
                    inputRef.current?.focus();
                  }}
                >
                  {mood.label}
                </button>
              ))}
            </div>

            <div className="lp-palette__foot">
              <span>
                <kbd className="lp-kbd">↑</kbd>
                <kbd className="lp-kbd">↓</kbd> to move
              </span>
              <span>
                <kbd className="lp-kbd">↵</kbd> to open
              </span>
              <span className="lp-palette__brand">Anveshna · command</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
