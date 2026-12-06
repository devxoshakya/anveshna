"use client";

import { Button, Row, Stage, type Act } from "@/components/stageshow/kit";
import { Check, History, Pause, Play } from "lucide-react";
import { ANIME } from "../data/anime";
import { stageTokens } from "./tokens";
import { useStageTheme } from "./theme";
import "./continue-stage.css";

type S = {
  hover: string | null;
  filled: boolean;
  playing: boolean;
  toast: boolean;
};

const initial: S = { hover: null, filled: false, playing: false, toast: false };
const poster: S = { hover: null, filled: true, playing: false, toast: true };

const ROWS = [
  {
    anime: ANIME.bluebox,
    key: "bluebox",
    title: "Blue Box",
    sub: "S2 · E4 · A Clear Answer",
    left: "12:48 left",
    pct: 62,
  },
  {
    anime: ANIME.frieren,
    key: "frieren",
    title: "Frieren",
    sub: "S1 · E3 · Killing Magic",
    left: "19:42 left",
    pct: 18,
  },
  {
    anime: ANIME.jjk,
    key: "jjk",
    title: "Jujutsu Kaisen",
    sub: "S3 · E3 · Metamorphosis",
    left: "18:20 left",
    pct: 22,
  },
  {
    anime: ANIME.apothecary,
    key: "apothecary",
    title: "The Apothecary Diaries",
    sub: "S3 · E7 · The Garden Party",
    left: "03:12 left",
    pct: 84,
  },
  {
    anime: ANIME.violet,
    key: "violet",
    title: "Violet Evergarden",
    sub: "S1 · E9 · A Letter",
    left: "08:05 left",
    pct: 36,
  },
];

async function script(a: Act<S>) {
  await a.wait(500);
  await a.set({ filled: true });
  await a.wait(1000);

  await a.move("resume-play");
  await a.wait(450);
  await a.click("resume-play");
  await a.set({ playing: true, toast: true });
  await a.wait(1900);
}

export function ContinueStage() {
  const theme = useStageTheme();

  return (
    <Stage<S>
      key={theme}
      width={760}
      height={430}
      compact={{ below: 620, width: 400, height: 372 }}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      theme={theme}
      tokens={stageTokens(theme)}
      fidelity="realistic"
      fill
      cursor={{
        at: { wide: { x: 470, y: 250 }, compact: { x: 352, y: 58 } },
        style: "large",
        ripple: true,
      }}
      className="continue-stage"
    >
      {(s) => (
        <div className="continue-panel">
          <div className="continue-head">
            <span className="continue-title">
              Continue watching
              <span className="continue-count">5 in progress</span>
            </span>
            <span className="continue-history">
              <History size={10} strokeWidth={1.9} />
              History
            </span>
          </div>

          <div className="continue-list">
            {ROWS.map((row) => {
              const active = row.key === "bluebox" && s.playing;
              return (
                <Row
                  key={row.key}
                  className="continue-row"
                  pad={6}
                  lead={
                    <span className="continue-art">
                      <img
                        src={row.anime.cover}
                        alt=""
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        width={230}
                        height={320}
                      />
                    </span>
                  }
                  title={<span className="continue-name">{row.title}</span>}
                  subtitle={
                    <span className="continue-sub">
                      <span className="continue-ep">{row.sub}</span>
                      <span className="continue-progress">
                        <i
                          style={{
                            width: `${s.filled ? row.pct : 0}%`,
                            transitionDelay: `${ROWS.indexOf(row) * 90}ms`,
                          }}
                        />
                      </span>
                    </span>
                  }
                  meta={
                    <span className="continue-trail">
                      <span className="continue-left">{row.left}</span>
                      <Button
                        variant={row.key === "bluebox" ? "primary" : "ghost"}
                        size="small"
                        className="continue-play"
                        data-target={
                          row.key === "bluebox" ? "resume-play" : undefined
                        }
                        aria-label={`Resume ${row.title}`}
                        icon={
                          active ? <Pause size={10} /> : <Play size={10} />
                        }
                      />
                    </span>
                  }
                />
              );
            })}
          </div>

          <div className="continue-foot">
            <span className="continue-sync">
              <i />
              Synced across every device
            </span>
            <span className="continue-toast" data-show={s.toast || undefined}>
              <Check size={10} strokeWidth={2.4} />
              Picked up at 12:48
            </span>
          </div>
        </div>
      )}
    </Stage>
  );
}
