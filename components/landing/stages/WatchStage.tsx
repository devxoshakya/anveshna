"use client";

import {
  Avatar,
  Button,
  Row,
  Stage,
  Window,
  type Act,
} from "@/components/stageshow/kit";
import {
  ArrowLeft,
  Check,
  Maximize,
  Pause,
  Play,
  Plus,
  Search,
  Settings,
  Share2,
  SkipForward,
  Volume2,
} from "lucide-react";
import { ANIME, FRIEREN_EPISODES } from "../data/anime";
import { stageTokens } from "./tokens";
import { useStageTheme } from "./theme";
import "./watch-stage.css";

const EPISODES = FRIEREN_EPISODES.slice(0, 8);

type S = {
  hover: string | null;
  skipped: boolean;
  toast: string | null;
  next: boolean;
  ep: number;
  progress: number;
};

const initial: S = {
  hover: null,
  skipped: false,
  toast: null,
  next: false,
  ep: 1,
  progress: 0,
};

const poster: S = {
  hover: null,
  skipped: true,
  toast: null,
  next: true,
  ep: 1,
  progress: 9,
};

async function script(a: Act<S>) {
  await a.wait(850);

  await a.move("skip-intro");
  await a.set({ hover: "skip" });
  await a.wait(800);

  await a.click("skip-intro");
  await a.set({
    hover: null,
    skipped: true,
    progress: 9,
    toast: "Intro skipped",
  });
  await a.wait(1500);
  await a.set({ toast: null });
  await a.wait(450);

  await a.set({ next: true });
  await a.wait(1700);

  await a.move("next-play");
  await a.wait(400);
  await a.click("next-play");
  await a.set({
    next: false,
    ep: 2,
    skipped: false,
    progress: 1,
    toast: "Episode 2",
  });
  await a.wait(1400);
  await a.set({ toast: null, progress: 3 });
  await a.wait(900);

  await a.set({ ...initial });
}

function clock(progress: number) {
  const total = Math.round((progress / 100) * 24 * 60);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function WatchStage() {
  const theme = useStageTheme();
  const episode = EPISODES[Math.min(initial.ep, EPISODES.length) - 1];

  return (
    <Stage<S>
      width={800}
      height={560}
      initial={initial}
      poster={poster}
      script={script}
      fill
      theme={theme}
      tokens={stageTokens(theme)}
      fidelity="realistic"
      cursor={{
        at: { wide: { x: 500, y: 500 }, compact: { x: 210, y: 442 } },
        style: "large",
        ripple: true,
      }}
      className="watch-stage"
    >
      {(s) => {
        const current = EPISODES[Math.min(s.ep, EPISODES.length) - 1] ?? episode;
        return (
          <Window
            url="anveshna.app/watch/154587"
            nav
            urlShape="pill"
            lights="color"
            className="watch-window"
            body={{ className: "watch-window-body" }}
          >
            <div className="watch-app">
              <header className="watch-top">
                <span className="watch-back" aria-hidden>
                  <ArrowLeft size={14} strokeWidth={1.9} />
                </span>
                <img
                  src="/loader-360.png"
                  alt="Anveshna"
                  className="watch-logo"
                  draggable={false}
                  width={360}
                  height={102}
                />
                <span className="watch-crumb">
                  <span className="watch-crumb-muted">Library</span>
                  <i>/</i>
                  <span>Frieren</span>
                </span>
                <span className="watch-top-actions">
                  <span className="watch-top-icon" aria-hidden>
                    <Search size={14} strokeWidth={1.8} />
                  </span>
                  <Avatar name="Dev Shakya" size={22} tone="accent" />
                </span>
              </header>

              <div className="watch-body">
                <main className="watch-main">
                  <div className="watch-player">
                    <img
                      className="watch-poster"
                      src={ANIME.frieren.banner}
                      alt=""
                      draggable={false}
                      width={1900}
                      height={800}
                    />
                    <div className="watch-player-grad" />
                    <span className="watch-quality">
                      <i /> 1080p
                    </span>

                    <span className="watch-bigplay" aria-hidden>
                      <Pause size={19} />
                    </span>

                    <div className="watch-controls">
                      <span className="watch-ctl">
                        <Play size={12} />
                      </span>
                      <span className="watch-ctl">
                        <SkipForward size={12} />
                      </span>
                      <span className="watch-time">{clock(s.progress)}</span>
                      <span className="watch-track">
                        <i style={{ width: `${s.progress}%` }} />
                        <b style={{ left: `${s.progress}%` }} />
                      </span>
                      <span className="watch-time watch-time--total">24:00</span>
                      <span className="watch-ctl">
                        <Volume2 size={12} />
                      </span>
                      <span className="watch-ctl">
                        <Settings size={12} />
                      </span>
                      <span className="watch-ctl">
                        <Maximize size={12} />
                      </span>
                    </div>

                    <Button
                      variant="secondary"
                      size="small"
                      className="watch-skip"
                      data-target="skip-intro"
                      data-show={s.skipped ? undefined : true}
                      data-hover={s.hover === "skip" || undefined}
                      trailingIcon={<SkipForward size={11} />}
                    >
                      Skip intro
                    </Button>

                    <div className="watch-toast" data-show={s.toast || undefined}>
                      <Check size={11} strokeWidth={2.4} />
                      <span>{s.toast}</span>
                    </div>

                    <div className="watch-next" data-show={s.next || undefined}>
                      <img
                        className="watch-next-cover"
                        src={ANIME.frieren.cover}
                        alt=""
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        width={230}
                        height={320}
                      />
                      <div className="watch-next-copy">
                        <span className="watch-next-kicker">Up next · EP 2</span>
                        <span className="watch-next-title">
                          It Didn’t Have to Be Magic…
                        </span>
                        <span className="watch-next-meta">
                          Starting in 8s · Autoplay
                        </span>
                      </div>
                      <span className="watch-next-ring" aria-hidden>
                        <svg viewBox="0 0 32 32">
                          <circle cx="16" cy="16" r="13" />
                          <circle cx="16" cy="16" r="13" className="on" />
                        </svg>
                        <Play size={9} />
                      </span>
                      <Button
                        variant="primary"
                        size="small"
                        className="watch-next-play"
                        data-target="next-play"
                        aria-label="Play next episode"
                        icon={<Play size={10} />}
                      />
                    </div>
                  </div>

                  <div className="watch-under">
                    <div className="watch-under-copy">
                      <span className="watch-kicker">
                        Season 1 · Episode {current.number} · {current.duration}
                      </span>
                      <span className="watch-name">
                        Frieren: Beyond Journey’s End
                      </span>
                      <span className="watch-epname">{current.title}</span>
                    </div>
                    <div className="watch-under-actions">
                      <Button
                        variant="secondary"
                        size="small"
                        icon={<Plus size={11} />}
                      >
                        Watchlist
                      </Button>
                      <Button
                        variant="ghost"
                        size="small"
                        aria-label="Share episode"
                        icon={<Share2 size={11} />}
                      />
                    </div>
                  </div>

                  <div className="watch-more">
                    <span className="watch-more-head">More like this</span>
                    <div className="watch-more-row">
                      {[ANIME.violet, ANIME.silent, ANIME.apothecary, ANIME.bluebox, ANIME.jjk].map(
                        (anime) => (
                          <span className="watch-more-card" key={anime.key}>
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
                          </span>
                        ),
                      )}
                    </div>
                  </div>
                </main>

                <aside className="watch-rail">
                  <div className="watch-rail-head">
                    <span>Episodes</span>
                    <span className="watch-season">Season 1</span>
                  </div>

                  <div className="watch-eps">
                    {EPISODES.map((ep) => {
                      const on = ep.number === s.ep;
                      return (
                        <Row
                          key={ep.number}
                          className="watch-ep"
                          pad={6}
                          selected={on}
                          lead={
                            <span className="watch-ep-num" data-on={on || undefined}>
                              {on ? (
                                <span className="watch-ep-playing" aria-hidden>
                                  <i />
                                  <i />
                                  <i />
                                </span>
                              ) : (
                                ep.number
                              )}
                            </span>
                          }
                          title={
                            <span className="watch-ep-title">
                              {ep.number}. {ep.title}
                            </span>
                          }
                          subtitle={
                            <span className="watch-ep-sub">
                              {on ? `${clock(s.progress)} watched` : ep.duration}
                            </span>
                          }
                          meta={
                            <span className="watch-ep-meta">
                              {on ? "Now" : ep.duration}
                            </span>
                          }
                        />
                      );
                    })}
                  </div>

                  <div className="watch-autoplay">
                    <span>Autoplay next</span>
                    <span className="watch-toggle" data-on>
                      <i />
                    </span>
                  </div>
                </aside>
              </div>
            </div>
          </Window>
        );
      }}
    </Stage>
  );
}
