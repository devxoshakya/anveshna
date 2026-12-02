"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Boxes,
  Eye,
  GitFork,
  Github,
  Play,
  Star,
  User,
  Users,
} from "lucide-react";
import { HeroStage } from "./HeroStage";
import { AiStage } from "./AiStage";
import { WatchStage } from "./WatchStage";
import { ContinueStage } from "./ContinueStage";
import { TonightStage } from "./TonightStage";
import { SiteNav } from "./SiteNav";
import { CommandPalette } from "./CommandPalette";
import { LandingVideo } from "./LandingVideo";
import { openPalette } from "./palette";
import { ANIME, LIBRARY, SHELF_A, SHELF_B, type Anime } from "./data";
import { ArrowLink, Reveal } from "./ui";
import type { RepoStats } from "@/lib/github";
import "./landing.css";

// === Product truths preserved ===
// - Ad-free, unlimited library
// - Pippo: AI guide that remembers where you left off
// - Hand-timed subtitles in 12 languages
// - Open-source, community-driven
// - Ghibli-inspired visual heritage

const PRINCIPLES = [
  "No ads, ever",
  "Autoplay, on your terms",
  "An unlimited library",
  "Subs in 12 languages",
];

const PLAYER_POINTS = [
  {
    title: "Skip, once.",
    body: "The intro button does its job, then leaves.",
  },
  {
    title: "To the second.",
    body: "Progress follows you across every screen.",
  },
  {
    title: "Up next, quietly.",
    body: "No countdown over the credits.",
  },
];

const PIPPO_POINTS = [
  {
    title: "Knows the road.",
    body: "Finished, dropped, paused. It remembers.",
  },
  {
    title: "Reasons, not rankings.",
    body: "A short, honest why. Never a spoiler.",
  },
  {
    title: "A guide, not a search box.",
    body: "Ask for a feeling. It walks the rest.",
  },
];

const MOODS = [
  {
    label: "quiet fantasy",
    query: "Something quiet, with magic and a little melancholy.",
  },
  {
    label: "comfort watch",
    query: "A comfort watch for a rainy evening.",
  },
  {
    label: "a good cry",
    query: "Something that will make me cry, gently.",
  },
];

// Read from the catalog rather than a hardcoded weekly schedule, so the shelf
// does not still claim last season's episode numbers.
const AIRING_NOW = LIBRARY.filter((anime) => anime.status === "Airing");

function formatCount(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  if (value < 1000) return String(value);
  const short = value / 1000;
  return `${short >= 10 ? Math.round(short) : short.toFixed(1).replace(/\.0$/, "")}k`;
}

function MarqueeRow({
  items,
  slow = false,
}: {
  items: Anime[];
  slow?: boolean;
}) {
  const doubled = [...items, ...items];
  return (
    <div className="lp-marquee" data-slow={slow || undefined}>
      <div className="lp-marquee__track">
        {doubled.map((anime, index) => (
          <Link
            href={`/watch/${anime.id}`}
            className="lp-marquee__card"
            key={`${anime.key}-${index}`}
            aria-hidden={index >= items.length || undefined}
            tabIndex={index >= items.length ? -1 : undefined}
          >
            <span className="lp-marquee__art">
              <img
                src={anime.cover}
                alt=""
                draggable={false}
                loading="lazy"
                decoding="async"
                width={230}
                height={320}
              />
            </span>
            <span className="lp-marquee__title">{anime.title}</span>
            <span className="lp-marquee__meta">
              {anime.type} · {anime.year} · ★ {anime.score}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

// === Design direction: Award-winning Persuade mode ===
// Thesis: Anveshna's unique mechanism is Pippo, the AI guide that transforms anime discovery
// from a list into a personal conversation. The visual world elevates the "quiet" aesthetic
// into a sophisticated, immersive experience that feels handcrafted, not algorithmic.

// Palette: Elevated warm neutrals with a signature accent that carries the "human touch"
// - Ground: Warm paper tone with deeper terracotta shadows
// - Accent: A sophisticated terracotta/red that signals the "human element"
// - Moss: For life/growth accents, preserving the existing brand signal
// - Gold: Reduced but present for moments of "quality"

// Type: A distinguished display serif for headlines + a refined sans for body
// - Display: Fraunces or Cormorant (bookish, warm, authoritative yet approachable)
// - Body: Nunito refined, with careful hierarchy

// First viewport thesis: The visitor arrives at a serene hero that doesn't shout
// "WATCH ANIME NOW" but rather invites "Discover your next favorite." Pippo appears
// not as a loud mascot but as a gentle presence. The primary action is subtly
// prominent - "Start watching" becomes a moment of connection, not a command.

export default function LandingPage({
  repoStats,
}: {
  repoStats?: RepoStats | null;
}) {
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
    <main className="lp" id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Anveshna",
            url: "https://anveshna.devxoshakya.xyz",
            applicationCategory: "EntertainmentApplication",
            operatingSystem: "Web",
            description:
              "A quieter home for anime. An endless shelf, a player that gets out of the way, and Pippo, a guide that remembers where you left off.",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          }),
        }}
      />
      <a className="lp-skip" href="#main-content">
        Skip to content
      </a>
      <SiteNav />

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

      <section className="lp-section" id="player">
        <div className="lp-shell">
          <div className="lp-feature">
            <Reveal className="lp-feature__panel">
              <h2 className="lp-h2">
                The player gets out of the <em>way</em>.
              </h2>
              <p className="lp-body">
                One clean frame. A skip that knows when you mean it. The next
                episode waiting at the edge.
              </p>

              <ul className="lp-points">
                {PLAYER_POINTS.map((point) => (
                  <li key={point.title}>
                    <span className="lp-points__dot" aria-hidden />
                    <span className="lp-points__copy">
                      <strong>{point.title}</strong>
                      <span>{point.body}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <ArrowLink href="/watch/154587" className="lp-feature__link">
                Open the player
              </ArrowLink>
            </Reveal>

            <Reveal className="lp-feature__visual" delay={0.1} blur>
              <div
                className="lp-demo lp-demo--player"
                aria-hidden
                inert
              >
                <WatchStage />
              </div>
              <div className="lp-caption">
                <span>Skip intro, next episode, in one breath.</span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="lp-section lp-section--tint" id="pippo">
        <div className="lp-shell">
          <div className="lp-feature lp-feature--flip">
            <Reveal className="lp-feature__panel">
              <h2 className="lp-h2">
                A guide for the
                <br />
                whole <em>journey</em>.
              </h2>
              <p className="lp-body">
                Tell Pippo the evening: slow, warm, a little melancholy. It
                reads your history, your pace, and what you have already seen.
              </p>

              <ul className="lp-points">
                {PIPPO_POINTS.map((point) => (
                  <li key={point.title}>
                    <span className="lp-points__dot" aria-hidden />
                    <span className="lp-points__copy">
                      <strong>{point.title}</strong>
                      <span>{point.body}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="lp-byok">
                <span className="lp-byok__tag">Your key</span>
                <p>Pippo runs on your Gemini key. It stays in your browser, not ours.</p>
              </div>

              <ArrowLink href="/chat" className="lp-feature__link">
                Meet Pippo
              </ArrowLink>
            </Reveal>

            <Reveal className="lp-feature__visual" delay={0.1} blur>
              <div
                className="lp-demo lp-demo--pippo"
                aria-hidden
                inert
              >
                <AiStage />
              </div>
              <div className="lp-caption">
                <span>Pippo, reading the mood of a Tuesday evening.</span>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="lp-section" id="quiet">
        <div className="lp-shell">
          <Reveal className="lp-section__head">
            <h2 className="lp-h2">
              Built for the way you
              <br />
              <em>actually</em> watch.
            </h2>
            <p className="lp-body lp-body--wide">
              The small things that keep the app out of the way.
            </p>
          </Reveal>

          <div className="lp-bento">
            <Reveal className="lp-tile lp-tile--collection" delay={0.04}>
              <div className="lp-collection__head">
                <h3 className="lp-collection__title">Airing now</h3>
                <span className="lp-live">
                  <i aria-hidden />
                  New episodes
                </span>
              </div>
              <div className="lp-collection__grid">
                {AIRING_NOW.slice(0, 6).map((anime) => (
                  <Link
                    href={`/watch/${anime.id}`}
                    className="lp-collection__cover"
                    key={anime.key}
                  >
                    <span className="lp-collection__art">
                      <img
                        src={anime.cover}
                        alt=""
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        width={230}
                        height={320}
                      />
                      <span className="lp-collection__badge">
                        <i aria-hidden /> Airing
                      </span>
                    </span>
                    <span className="lp-collection__name">{anime.title}</span>
                    <span className="lp-collection__meta">
                      {anime.type} · {anime.episodes} eps · ★ {anime.score}
                    </span>
                  </Link>
                ))}
              </div>
              <div className="lp-collection__foot">
                <span>{AIRING_NOW.length} airing now</span>
                <Link href="/trending" className="lp-collection__link">
                  See what’s airing
                  <ArrowRight size={13} strokeWidth={1.9} aria-hidden />
                </Link>
              </div>
            </Reveal>

            <Reveal className="lp-tile lp-tile--continue" delay={0.1}>
              <div className="lp-tile__copy">
                <div className="lp-tile__top">
                  <h3 className="lp-tile__title">Keep your place.</h3>
                  <span className="lp-tile__status">
                    <i aria-hidden />
                    Synced
                  </span>
                </div>
                <p className="lp-tile__body">
                  Close the laptop. Pick up on the TV, the phone, or the tablet.
                </p>
              </div>
              <div className="lp-tile__stage" aria-hidden inert>
                <ContinueStage />
              </div>
            </Reveal>

            <Reveal className="lp-tile lp-tile--languages" delay={0.1}>
              <h3 className="lp-languages__title">
                <span className="lp-languages__number">12</span>
                <span className="lp-languages__label">
                  languages, timed by hand.
                </span>
              </h3>
              <div className="lp-languages__sample">
                <span className="lp-languages__sample-jp" lang="ja">
                  物語は、ゆっくりと。
                </span>
                <span className="lp-languages__sample-en">
                  Some stories take their time.
                </span>
              </div>
              <div className="lp-languages__chips">
                {["EN", "JP", "ES", "FR", "DE", "PT", "IT", "HI", "KO", "ZH", "AR", "PL"].map(
                  (code) => (
                    <span key={code}>{code}</span>
                  ),
                )}
              </div>
              <p className="lp-tile__body">
                No auto-translate. Every line checked.
              </p>
            </Reveal>

            <Reveal className="lp-tile lp-tile--mood" delay={0.14}>
              <div className="lp-mood__copy">
                <h3 className="lp-tile__title">Start with a feeling.</h3>
                <p className="lp-tile__body">
                  Not sure what to watch? Give Pippo a mood. It finds the title,
                  not a list.
                </p>
              </div>
              <div className="lp-mood__chips">
                {MOODS.map((mood) => (
                  <button
                    key={mood.label}
                    type="button"
                    onClick={() => openPalette(mood.query)}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>
              <div className="lp-mood__answer" aria-hidden>
                <img
                  className="lp-mood__answer-cover"
                  src={ANIME.frieren.cover}
                  alt=""
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  width={230}
                  height={320}
                />
                <div className="lp-mood__answer-copy">
                  <span className="lp-mood__answer-label">
                    <i aria-hidden />
                    Pippo picked
                  </span>
                  <span className="lp-mood__answer-title">Frieren</span>
                  <span className="lp-mood__answer-why">
                    Quiet fantasy, long memory.
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="lp-mood__foot"
                onClick={() => openPalette()}
              >
                Ask Pippo
                <ArrowRight size={13} strokeWidth={1.9} aria-hidden />
              </button>
              <span className="lp-mood__portrait" aria-hidden>
                <img
                  src="/pippo-160.png"
                  alt=""
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  width={160}
                  height={160}
                />
              </span>
            </Reveal>

            <Reveal className="lp-tile lp-tile--metrics" delay={0.04}>
              <div className="lp-tile__top">
                <h3 className="lp-tile__title">Quietly growing.</h3>
                <span className="lp-metrics__live">
                  <i aria-hidden />
                  Public beta
                </span>
              </div>
              <div className="lp-metrics__numbers">
                <div>
                  <strong>8K+</strong>
                  <span>unique visitors</span>
                </div>
                <div>
                  <strong>30K+</strong>
                  <span>views</span>
                </div>
                <div>
                  <strong>44<span>m</span></strong>
                  <span>avg. session</span>
                </div>
              </div>
              <div className="lp-metrics__chart" aria-hidden>
                <div className="lp-metrics__chart-top">
                  <span>Visitors</span>
                  <span>Daily</span>
                </div>
                <svg viewBox="0 0 320 110" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="lp-count-fill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="currentColor" stopOpacity=".22" />
                      <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    className="lp-metrics__grid"
                    d="M0 24 H320 M0 54 H320 M0 84 H320"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity=".12"
                    strokeDasharray="2 4"
                  />
                  <path
                    d="M0 92 C18 88 25 81 42 83 S66 69 84 72 S110 52 130 57 S158 42 176 47 S204 31 222 36 S250 22 268 27 S296 14 320 18 V110 H0 Z"
                    fill="url(#lp-count-fill)"
                  />
                  <path
                    d="M0 92 C18 88 25 81 42 83 S66 69 84 72 S110 52 130 57 S158 42 176 47 S204 31 222 36 S250 22 268 27 S296 14 320 18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="320" cy="18" r="2.6" fill="currentColor" />
                </svg>
                <div className="lp-metrics__axis">
                  <span>Nov 1</span>
                  <span>Nov 15</span>
                  <span>Nov 30</span>
                </div>
              </div>
              <p className="lp-metrics__note">
                Our own analytics, last 30 days.
              </p>
            </Reveal>

            <Reveal className="lp-tile lp-tile--source" delay={0.1}>
              <div className="lp-source__lead">
                <div className="lp-source__head">
                  <h3 className="lp-tile__title">Built in the open.</h3>
                  <a
                    className="lp-source__link"
                    href="https://github.com/devxoshakya/anveshna"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github size={13} strokeWidth={1.8} aria-hidden />
                    GitHub
                    <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden />
                  </a>
                </div>

                <p className="lp-tile__body">
                  A small project with a long memory. Every quiet part is in the
                  repository.
                </p>

                <div className="lp-source__deploy">
                  <div className="lp-source__deploy-copy">
                    <span className="lp-source__deploy-label">Self-host</span>
                    <span className="lp-source__deploy-note">
                      Diploi · Finland · zero config
                    </span>
                  </div>
                  <a
                    className="lp-deploy__button"
                    href="https://diploi.com/launch/devxoshakya/anveshna"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Deploy Anveshna on Diploi"
                  >
                    <Boxes size={13} strokeWidth={1.8} aria-hidden />
                    Deploy
                    <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden />
                  </a>
                </div>
              </div>

              <div className="lp-source__proof">
                <div className="lp-source__stats">
                  <span>
                    <Star size={12} aria-hidden />
                    <strong>{formatCount(repoStats?.stars)}</strong>
                    <small>stars</small>
                  </span>
                  <span>
                    <GitFork size={12} aria-hidden />
                    <strong>{formatCount(repoStats?.forks)}</strong>
                    <small>forks</small>
                  </span>
                  <span>
                    <Eye size={12} aria-hidden />
                    <strong>{formatCount(repoStats?.watching)}</strong>
                    <small>watching</small>
                  </span>
                  <span>
                    <Users size={12} aria-hidden />
                    <strong>{formatCount(repoStats?.contributors)}</strong>
                    <small>contributors</small>
                  </span>
                </div>
                                  <div className="lp-source__graph" aria-hidden>
                    {Array.from({ length: 196 }, (_, i) => {
                      const v = (i * 13) % 17;
                      return (
                        <i
                          key={i}
                          data-level={v < 8 ? 0 : v < 12 ? 1 : v < 15 ? 2 : 3}
                        />
                      );
                    })}
                  </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="lp-interlude" aria-label="An interlude">
        <LandingVideo
          className="lp-interlude__film"
          src="/videos/interlude.mp4"
          poster="/ghibli-interlude.jpg"
        />
        <div className="lp-interlude__wash" aria-hidden />
        <div className="lp-shell lp-interlude__inner">
          <p className="lp-interlude__quote">
            Some stories are better
            <br />
            when they take their <em>time</em>.
          </p>
          <span className="lp-interlude__note">
            For the evenings that need a longer road.
          </span>
        </div>
      </section>

      <section className="lp-section lp-section--shelf" id="library">
        <div className="lp-shell lp-shelf__head">
          <Reveal>
            <h2 className="lp-h2">
              A shelf that <em>never ends</em>.
            </h2>
            <p className="lp-body lp-body--wide">
              Real covers, real scores, and always another title. The library
              is unlimited, so the evening never runs out.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lp-shelf__link">
            <ArrowLink href="/search?sort=POPULARITY_DESC&type=ANIME">
              Browse the library
            </ArrowLink>
          </Reveal>
        </div>

        <Reveal delay={0.06} className="lp-shelf__marquees">
          <MarqueeRow items={SHELF_A} />
          <MarqueeRow items={SHELF_B} slow />
        </Reveal>
      </section>

      <section className="lp-cta" id="begin">
        <div className="lp-shell">
          <Reveal className="lp-cta__card" delay={0.02}>
            <div className="lp-cta__bg" aria-hidden>
              <img
                src="/cta-night.jpg"
                alt=""
                draggable={false}
                loading="lazy"
                decoding="async"
                width={1392}
                height={752}
              />
              <span className="lp-cta__wash" />
            </div>

            <div className="lp-cta__copy">
              <span className="lp-cta__pill">
                <i aria-hidden />
                Tonight · a quiet evening
              </span>
              <h2 className="lp-cta__title">
                Find the one that feels like <em>tonight</em>.
              </h2>
              <p className="lp-cta__lead">
                Start with a mood. Pippo reads the evening and finds the title,
                not another list to scroll.
              </p>

              <div className="lp-cta__moods">
                <span>Start with</span>
                {MOODS.map((mood) => (
                  <button
                    key={mood.label}
                    type="button"
                    onClick={() => openPalette(mood.query)}
                  >
                    {mood.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lp-cta__show" aria-hidden inert>
              <TonightStage />
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="lp-shell lp-footer__grid">
          <div className="lp-footer__brand">
            <img
              src="/loader-360.png"
              alt="Anveshna"
              draggable={false}
              width={360}
              height={102}
            />
            <p>A careful home for endless anime.</p>
            <span className="lp-footer__note">
              Made slowly, with subtitles on.
            </span>
          </div>

          <div className="lp-footer__col">
            <h4>Explore</h4>
            <Link href="/home">Home</Link>
            <Link href="/trending">Trending</Link>
            <Link href="/search?sort=POPULARITY_DESC&type=ANIME">
              Search
            </Link>
            <Link href="/history">History</Link>
          </div>

          <div className="lp-footer__col">
            <h4>Product</h4>
            <Link href="/chat">Pippo</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/dmca-policy">DMCA</Link>
          </div>

          <div className="lp-footer__col">
            <h4>Elsewhere</h4>
            <a
              href="https://github.com/devxoshakya/anveshna"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github size={13} strokeWidth={1.8} aria-hidden />
              GitHub
            </a>
            <a
              href="https://github.com/devxoshakya"
              target="_blank"
              rel="noopener noreferrer"
            >
              <User size={13} strokeWidth={1.8} aria-hidden />
              Dev Shakya
            </a>
            <a
              href="https://github.com/akshitasrivastava20"
              target="_blank"
              rel="noopener noreferrer"
            >
              <User size={13} strokeWidth={1.8} aria-hidden />
              Akshita Srivastava
            </a>
          </div>
        </div>

        <div className="lp-shell lp-footer__bottom">
          <span>© 2026 Anveshna. All stories belong to their makers.</span>
          <a href="#top" className="lp-footer__top">
            Back to top
            <ArrowUp size={13} strokeWidth={2} aria-hidden />
          </a>
        </div>
      </footer>

      <CommandPalette />
    </main>
  );
}