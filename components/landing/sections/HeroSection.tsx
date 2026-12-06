"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { HeroStage } from "../stages/HeroStage";
import { LandingVideo } from "../LandingVideo";
import { Reveal } from "../ui/Reveal";
import { PRINCIPLES } from "../data/content";

export function HeroSection() {
  const [showFilm, setShowFilm] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(
      "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
    );
    const update = () => setShowFilm(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <>
      <section
        className="lp-hero lp-hero--video"
        id="main-content"
        tabIndex={-1}
      >
        <div className="lp-hero__media" aria-hidden>
          {showFilm ? (
            <LandingVideo
              className="lp-hero__film"
              src="/videos/hero-night-720.mp4"
              poster="/videos/hero-night-poster.jpg"
              eager
            />
          ) : null}
          <div className="lp-hero__scrim" />
        </div>

        <div className="lp-shell lp-hero__inner">
          <Reveal className="lp-hero__copy">
            <h1 className="lp-hero__title">
              Anime, held in
              <br />
              a <em>quieter</em> light.
            </h1>

            <p className="lp-hero__lead">
              An endless shelf, a player that gets out of the way, and Pippo, a
              guide that remembers where you left off.
            </p>

            <div className="lp-hero__actions">
              <Link href="/home" className="lp-button lp-button--primary">
                <span>Start watching</span>
                <span className="lp-button__icon" aria-hidden>
                  <Play size={13} fill="currentColor" strokeWidth={0} />
                </span>
              </Link>
              <a href="#pippo" className="lp-button lp-button--secondary">
                <span>Meet Pippo</span>
                <span className="lp-button__icon" aria-hidden>
                  <ArrowRight size={14} strokeWidth={2} />
                </span>
              </a>
            </div>
          </Reveal>

          <Reveal className="lp-hero__stage" delay={0.08} blur>
            <div className="lp-demo lp-demo--hero" aria-hidden inert>
              <HeroStage />
            </div>
          </Reveal>
        </div>
      </section>

      <div className="lp-strip">
        <div className="lp-shell lp-strip__inner">
          {PRINCIPLES.map((line) => (
            <span key={line} className="lp-strip__item">
              <i aria-hidden />
              {line}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
