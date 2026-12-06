"use client";

import {
  Avatar,
  Button,
  Field,
  Kbd,
  Row,
  Stage,
  Window,
  type Act,
} from "@/components/stageshow/kit";
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  Clock,
  History,
  Home,
  Maximize,
  MessageCircle,
  Play,
  Plus,
  Search,
  Settings,
  Share2,
  Shuffle,
  Star,
  TrendingUp,
  Tv,
  Volume2,
} from "lucide-react";
import {
  ANIME,
  FRIEREN_EPISODES,
  TOP_AIRING,
  TRENDING,
} from "../data/anime";
import { stageTokens } from "./tokens";
import { useStageTheme } from "./theme";
import "./hero-stage.css";

type S = {
  view: "home" | "watch";
  hover: string | null;
  loading: boolean;
  scrolled: boolean;
};

const initial: S = {
  view: "home",
  hover: null,
  loading: false,
  scrolled: false,
};

const poster: S = {
  view: "home",
  hover: "frieren",
  loading: false,
  scrolled: false,
};

async function script(a: Act<S>) {
  await a.wait(700);

  await a.move("cover-frieren");
  await a.set({ hover: "frieren" });
  await a.wait(800);

  await a.click("cover-frieren");
  await a.set({ view: "watch", hover: null, loading: true, scrolled: false });
  await a.move("watch-player");
  await a.wait(1200);

  await a.set({ loading: false });
  await a.wait(650);

  await a.set({ scrolled: true });
  await a.wait(1700);

  await a.move("watch-back");
  await a.wait(400);
  await a.click("watch-back");
  await a.set({ view: "home", scrolled: false, loading: false });
  await a.wait(500);

  await a.set({ ...initial });
}

const NAV = [
  { icon: Home, label: "Home", on: true },
  { icon: TrendingUp, label: "Trending" },
  { icon: Search, label: "Search" },
  { icon: History, label: "History" },
  { icon: MessageCircle, label: "Pippo" },
];

const GENRES = [
  "Action",
  "Adventure",
  "Fantasy",
  "Romance",
  "Slice of life",
  "Sci-fi",
];

const HOME_COVERS = [...TRENDING, ANIME.apothecary].slice(0, 6);
const AIRING = [...TOP_AIRING, { anime: ANIME.jjk, trend: 2 }];
const MORE = [
  ANIME.violet,
  ANIME.silent,
  ANIME.apothecary,
  ANIME.bluebox,
  ANIME.jjk,
];
const WATCH_EPS = FRIEREN_EPISODES.slice(0, 7);

export function HeroStage() {
  const theme = useStageTheme();

  return (
    <Stage<S>
      width={900}
      height={400}
      compact={{ below: 560, width: 358, height: 300 }}
      initial={initial}
      poster={poster}
      script={script}
      fill
      theme={theme}
      tokens={stageTokens(theme)}
      fidelity="realistic"
      cursor={{
        at: { wide: { x: 300, y: 250 }, compact: { x: 196, y: 205 } },
        style: "large",
        ripple: true,
      }}
      className="hero-stage"
    >
      {(s, _rect, layout) => (
        <Window
          url={
            s.view === "watch"
              ? "anveshna.app/watch/154587"
              : "anveshna.app/home"
          }
          nav={layout === "wide"}
          urlShape="pill"
          lights="color"
          className="hw-window"
          body={{ className: "hw-window-body" }}
        >
          {s.view === "watch" ? (
            <div className="hw-watchpage">
              <header className="hw-watch-top">
                <span className="hw-watch-back" data-target="watch-back">
                  <ArrowLeft size={14} strokeWidth={1.8} />
                </span>
                <img
                  src="/loader-360.png"
                  alt="Anveshna"
                  className="hw-logo hw-logo--watch"
                  draggable={false}
                  width={360}
                  height={102}
                />
                <div className="hw-watch-crumb">
                  <span>Library</span>
                  <ChevronRight size={9} />
                  <span>Frieren</span>
                </div>
                <div className="hw-watch-tools">
                  <span className="hw-icon-btn" aria-hidden>
                    <Search size={14} strokeWidth={1.8} />
                  </span>
                  <Avatar name="Dev Shakya" size={23} tone="accent" />
                </div>
              </header>

              <div className="hw-watch-body">
                <div
                  className="hw-watch-scroll"
                  data-scrolled={s.scrolled || undefined}
                >
                  <main className="hw-watch-main">
                    <div className="hw-watch-player" data-target="watch-player">
                      <img
                        className="hw-watch-poster"
                        src={ANIME.frieren.banner}
                        alt=""
                        draggable={false}
                        width={1900}
                        height={800}
                      />
                      <div className="hw-watch-shade" />
                      <div
                        className="hw-watch-loading"
                        data-show={s.loading || undefined}
                      >
                        <span className="hw-spinner" />
                        <span>Loading episode</span>
                      </div>
                      <div
                        className="hw-watch-ready"
                        data-show={!s.loading || undefined}
                      >
                        <span className="hw-kicker">
                          <i /> EP 1 · The Journey’s End
                        </span>
                        <span className="hw-watch-play">
                          <Play size={16} fill="currentColor" />
                        </span>
                      </div>
                      <div className="hw-watch-controls">
                        <span className="hw-watch-track">
                          <i />
                        </span>
                        <span>00:00 / 24:00</span>
                        <span className="hw-watch-controls-end">
                          <Volume2 size={12} />
                          <Settings size={12} />
                          <Maximize size={12} />
                        </span>
                      </div>
                    </div>

                    <div className="hw-watch-under">
                      <div className="hw-watch-title-row">
                        <div>
                          <span className="hw-watch-eyebrow">
                            Season 1 · Episode 1
                          </span>
                          <div className="hw-watch-title">
                            The Journey’s End
                          </div>
                        </div>
                        <div className="hw-watch-under-actions">
                          <Button
                            variant="secondary"
                            size="small"
                            icon={<Plus size={11} />}
                            className="hw-watch-action"
                          >
                            Watchlist
                          </Button>
                          <Button
                            variant="ghost"
                            size="small"
                            icon={<Share2 size={11} />}
                            className="hw-watch-icon"
                            aria-label="Share episode"
                          />
                        </div>
                      </div>
                      <div className="hw-watch-meta">
                        <span>
                          <Star size={10} /> 9.1
                        </span>
                        <span>
                          <Clock size={10} /> 24 min
                        </span>
                        <span>Subtitled · 12 languages</span>
                      </div>
                    </div>

                    <div className="hw-watch-more">
                      <div className="hw-watch-more-head">
                        <span>More like this</span>
                        <span>
                          View all <ChevronRight size={9} />
                        </span>
                      </div>
                      <div className="hw-watch-more-row">
                        {MORE.map((anime) => (
                          <span className="hw-watch-more-card" key={anime.key}>
                            <img
                              src={anime.cover}
                              alt=""
                              draggable={false}
                              loading="lazy"
                              decoding="async"
                              width={230}
                              height={320}
                            />
                            <span>{anime.title}</span>
                            <small>{anime.score}</small>
                          </span>
                        ))}
                      </div>
                    </div>
                  </main>

                  <aside className="hw-watch-rail">
                    <div className="hw-watch-rail-head">
                      <span>Episodes</span>
                      <span>Season 1</span>
                    </div>
                    <div className="hw-watch-eps">
                      {WATCH_EPS.map((ep) => (
                        <Row
                          key={ep.number}
                          className="hw-watch-ep"
                          pad={0}
                          selected={ep.number === 1}
                          lead={
                            <span className="hw-watch-epnum">
                              {String(ep.number).padStart(2, "0")}
                            </span>
                          }
                          title={
                            <span className="hw-watch-eptitle">
                              {ep.title}
                            </span>
                          }
                          subtitle={
                            <span className="hw-watch-epmeta">
                              {ep.duration} · Subtitled
                            </span>
                          }
                        />
                      ))}
                    </div>
                  </aside>
                </div>
              </div>
            </div>
          ) : (
            <div className="hw-app">
              <div className="hw-appbar">
                <img
                  src="/loader-360.png"
                  alt="Anveshna"
                  className="hw-logo"
                  draggable={false}
                  width={360}
                  height={102}
                />
                <Field
                  className="hw-search"
                  value=""
                  placeholder="Search anime, genres, studios"
                  leading={<Search size={13} strokeWidth={1.8} />}
                  trailing={<Kbd keys={["⌘", "K"]} plain />}
                  box={{ "data-cursor": "ibeam" }}
                />
                <div className="hw-appbar-actions">
                  <span className="hw-icon-btn" aria-hidden>
                    <Shuffle size={15} strokeWidth={1.8} />
                  </span>
                  <span className="hw-icon-btn hw-bell" aria-hidden>
                    <Bell size={15} strokeWidth={1.8} />
                    <i />
                  </span>
                  <Avatar name="Dev Shakya" size={23} tone="accent" />
                </div>
              </div>

              <div className="hw-body">
                <aside className="hw-rail">
                  {NAV.map(({ icon: Glyph, label, on }) => (
                    <span
                      key={label}
                      className="hw-nav"
                      data-on={on || undefined}
                    >
                      <Glyph size={16} strokeWidth={1.8} />
                      <span>{label}</span>
                    </span>
                  ))}
                </aside>

                <main className="hw-main">
                  <div className="hw-banner">
                    <img
                      src={ANIME.apothecary.banner}
                      alt=""
                      draggable={false}
                      width={1900}
                      height={800}
                    />
                    <div className="hw-banner-grad" />
                    <div className="hw-banner-copy">
                      <span className="hw-kicker">
                        <i /> Season 3 · New episode
                      </span>
                      <div className="hw-banner-title">
                        The Apothecary Diaries
                      </div>
                      <div className="hw-banner-meta">
                        <span>
                          <Tv size={11} /> TV
                        </span>
                        <span>
                          <Star size={11} /> 85
                        </span>
                        <span>
                          <Clock size={11} /> 24 min
                        </span>
                        <span>Drama · Mystery</span>
                      </div>
                      <div className="hw-banner-actions">
                        <Button
                          variant="primary"
                          size="small"
                          icon={<Play size={11} />}
                          className="hw-watch"
                        >
                          Watch now
                        </Button>
                        <Button
                          variant="secondary"
                          size="small"
                          icon={<Plus size={11} />}
                          className="hw-watch hw-watch--ghost"
                        >
                          Watchlist
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="hw-genres">
                    {GENRES.map((genre, index) => (
                      <span key={genre} data-on={index === 0 || undefined}>
                        {genre}
                      </span>
                    ))}
                  </div>

                  <div className="hw-tabs">
                    <span data-on>Trending</span>
                    <span>Popular</span>
                    <span>Top rated</span>
                    <span className="hw-tabs-link">
                      View all <ChevronRight size={10} />
                    </span>
                  </div>

                  <div className="hw-covers">
                    {HOME_COVERS.map((anime) => (
                      <div
                        key={anime.key}
                        className="hw-cover"
                        data-target={`cover-${anime.key}`}
                        data-hover={s.hover === anime.key || undefined}
                      >
                        <div className="hw-cover-art">
                          <img
                            src={anime.cover}
                            alt=""
                            draggable={false}
                            loading="lazy"
                            decoding="async"
                            width={230}
                            height={320}
                          />
                          <span className="hw-cover-play">
                            <Play size={15} />
                          </span>
                          <span className="hw-cover-type">{anime.type}</span>
                        </div>
                        <span className="hw-cover-title">{anime.title}</span>
                      </div>
                    ))}
                  </div>
                </main>

                <aside className="hw-aside">
                  <div className="hw-aside-head">
                    <span>Top airing</span>
                    <span className="hw-aside-live">
                      <i /> Live
                    </span>
                  </div>
                  <div className="hw-aside-list">
                    {AIRING.map(({ anime }) => (
                      <Row
                        key={anime.key}
                        pad={0}
                        className="hw-rail-row"
                        lead={
                          <img
                            src={anime.cover}
                            alt=""
                            className="hw-rail-thumb"
                            draggable={false}
                            loading="lazy"
                            decoding="async"
                            width={230}
                            height={320}
                          />
                        }
                        title={
                          <span className="hw-rail-title">{anime.title}</span>
                        }
                        subtitle={
                          <span className="hw-rail-sub">
                            {anime.type} · {anime.episodes} eps
                          </span>
                        }
                        meta={
                          <span className="hw-rail-score">
                            <Star size={9} /> {anime.score}
                          </span>
                        }
                      />
                    ))}
                  </div>
                  <div className="hw-aside-foot">
                    <span
                      className="hw-aside-trend"
                      data-up={TOP_AIRING[0].trend > 0}
                    >
                      ▲ {TOP_AIRING[0].trend}
                    </span>
                    <span>One Piece is climbing</span>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </Window>
      )}
    </Stage>
  );
}
