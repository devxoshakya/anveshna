"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number },
  ) => number;
  cancelIdleCallback?: (id: number) => void;
};

type Props = {
  src: string;
  poster: string;
  className?: string;
  /** Load as soon as the browser is idle instead of waiting for the viewport. */
  eager?: boolean;
};

/**
 * Poster first, film second. The video source is attached only when the slot
 * is near the viewport (or the browser is idle for the hero), so the poster is
 * what paints first. Once playback actually starts the film fades in over it.
 * Repeat visits play from the long-lived HTTP cache with no poster flash.
 */
export function LandingVideo({ src, poster, className, eager = false }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!eager) {
      if (!("IntersectionObserver" in window)) {
        setEnabled(true);
        return;
      }
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setEnabled(true);
            observer.disconnect();
          }
        },
        { rootMargin: "400px 0px" },
      );
      observer.observe(host);
      return () => observer.disconnect();
    }

    // Let the poster and the rest of the first screen paint before the film
    // starts competing for bandwidth.
    const idle = window as IdleWindow;
    if (idle.requestIdleCallback) {
      const id = idle.requestIdleCallback(() => setEnabled(true), {
        timeout: 800,
      });
      return () => idle.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setEnabled(true), 200);
    return () => window.clearTimeout(id);
  }, [eager]);

  const play = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const started = video.play();
    if (started) started.catch(() => undefined);
  }, []);

  useEffect(() => {
    if (enabled) play();
  }, [enabled, play]);

  return (
    <div
      ref={hostRef}
      className={`lp-video${className ? ` ${className}` : ""}`}
      data-ready={ready || undefined}
      aria-hidden
    >
      <img
        className="lp-video__poster"
        src={poster}
        alt=""
        aria-hidden
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "auto"}
      />
      {enabled ? (
        <video
          ref={videoRef}
          className="lp-video__el"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          onCanPlay={play}
          onPlaying={() => setReady(true)}
          onError={() => setReady(false)}
        >
          <source src={src} type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}
