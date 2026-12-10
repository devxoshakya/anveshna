"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Loader from "@/app/loading";

const SHOW_DELAY = 150;
// Safety net for navigations that never commit (for example a link click racing
// the watch page's episode URL sync).
const MAX_VISIBLE = 4000;

export function GlobalLoader() {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const [visible, setVisible] = useState(false);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (showTimer.current) clearTimeout(showTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    showTimer.current = null;
    hideTimer.current = null;
  }, []);

  const hide = useCallback(() => {
    clearTimers();
    setVisible(false);
  }, [clearTimers]);

  const start = useCallback(() => {
    clearTimers();
    showTimer.current = setTimeout(() => {
      setVisible(true);
      hideTimer.current = setTimeout(() => setVisible(false), MAX_VISIBLE);
    }, SHOW_DELAY);
  }, [clearTimers]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = (event.target as Element | null)?.closest?.(
        "a[href]",
      ) as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) {
        return;
      }

      const href = link.getAttribute("href");
      if (href?.startsWith("#")) return;

      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return;
      }

      start();
    };

    const handlePopState = () => start();
    const handleHashChange = () => hide();

    document.addEventListener("click", handleClick, true);
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("pageshow", hide);

    return () => {
      document.removeEventListener("click", handleClick, true);
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("pageshow", hide);
      clearTimers();
    };
  }, [clearTimers, hide, start]);

  useEffect(() => {
    hide();
  }, [pathname, search, hide]);

  if (!visible) return null;

  return (
    // Start below the 64px navbar plus its 2px bottom border.
    <div
      className={`pointer-events-none fixed z-[9999] bg-background ${
        pathname === "/"
          ? "inset-0"
          : "inset-x-0 top-[calc(4rem+2px)] bottom-16 md:bottom-0 md:left-17.5"
      }`}
      aria-hidden="true"
    >
      <Loader className="h-full" />
    </div>
  );
}
