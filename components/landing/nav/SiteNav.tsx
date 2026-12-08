"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ArrowUpRight, Moon, Search, Sun } from "lucide-react";
import { openPalette } from "../lib/palette";
import { Kbd } from "../ui/Kbd";

// The CSS minifier collapses the pair to the -webkit- form, which current
// Chrome ignores. Keep the standard property inline so the search field
// actually blurs what sits behind it.
const SEARCH_GLASS = {
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
} as const;

export function SiteNav() {
  const { resolvedTheme, setTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Dark is the default, so the pre-hydration icon and label must say dark.
  const dark = mounted ? resolvedTheme !== "light" : true;

  return (
    <header className="lp-nav" data-scrolled={scrolled || undefined}>
      <div className="lp-nav__inner">
        <div className="lp-nav__lead">
          <Link href="/" className="lp-brand" aria-label="Anveshna home">
            <img
              src="/loader-360.png"
              alt="Anveshna"
              draggable={false}
              width={360}
              height={102}
            />
          </Link>
        </div>

        <button
          type="button"
          className="lp-nav__search"
          onClick={() => openPalette()}
          aria-haspopup="dialog"
          style={SEARCH_GLASS}
        >
          <Search size={15} strokeWidth={1.9} aria-hidden />
          <span>Search anime, genres, studios</span>
          <Kbd>⌘K</Kbd>
        </button>

        <div className="lp-nav__actions">
          <button
            type="button"
            className="lp-icon-btn lp-nav__mobile-search"
            onClick={() => openPalette()}
            aria-label="Search the library"
            aria-haspopup="dialog"
          >
            <Search size={16} strokeWidth={1.8} />
          </button>

          <button
            type="button"
            className="lp-icon-btn"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {dark ? (
              <Sun size={16} strokeWidth={1.8} />
            ) : (
              <Moon size={16} strokeWidth={1.8} />
            )}
          </button>

          <Link href="/home" className="lp-nav__cta">
            <span>Open app</span>
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
}
