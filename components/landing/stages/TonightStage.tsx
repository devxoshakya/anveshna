"use client";

import { Badge, Button, Row, Stage, Window } from "@/components/stageshow/kit";
import { Play, ThumbsDown, ThumbsUp } from "lucide-react";
import { ANIME } from "../data/anime";
import { stageTokens } from "./tokens";
import "./tonight-stage.css";

// The CTA's product shot: Pippo's answer for one evening, cropped by the card's
// right edge. A still, so the poster is the only frame anyone sees.

const LATER = [
  { anime: ANIME.violet, why: "Gentle, aching, beautifully drawn.", score: 85 },
  { anime: ANIME.silent, why: "A soft story about being seen.", score: 88 },
];

export function TonightStage() {
  return (
    <Stage
      width={600}
      height={452}
      theme="dark"
      tokens={stageTokens("dark")}
      compact={{ below: 520, width: 360, height: 300 }}
      fidelity="realistic"
      className="tonight-stage"
    >
      {() => (
        <Window
          title="Pippo"
          toolbar={
            <Badge tone="success" dot>
              Gemini
            </Badge>
          }
          className="tonight-window"
          body={{ className: "tonight-body" }}
        >
          <div className="tonight">
            <div className="tonight-head">
              <span className="tonight-eyebrow">Good evening.</span>
              <span className="tonight-time">21:40</span>
            </div>

            <p className="tonight-ask">
              “Something quiet, with a little magic.”
            </p>

            <div className="tonight-pick">
              <img
                src={ANIME.frieren.cover}
                alt=""
                className="tonight-cover"
                draggable={false}
                loading="lazy"
                decoding="async"
                width={230}
                height={320}
              />
              <div className="tonight-pick-copy">
                <span className="tonight-label">
                  <i aria-hidden />
                  Pippo picked
                </span>
                <span className="tonight-title">{ANIME.frieren.title}</span>
                <span className="tonight-why">Slow fantasy, long memory.</span>
              </div>
              <span className="tonight-match">
                <b>90</b>
                <i>match</i>
              </span>
            </div>

            <div className="tonight-actions">
              <Button
                variant="primary"
                size="small"
                icon={<Play size={11} />}
                className="tonight-start"
              >
                Start watching
              </Button>
              <Button
                variant="ghost"
                size="small"
                aria-label="Good pick"
                icon={<ThumbsUp size={11} />}
              />
              <Button
                variant="ghost"
                size="small"
                aria-label="Bad pick"
                icon={<ThumbsDown size={11} />}
              />
              <span className="tonight-hint">One title, not a list</span>
            </div>

            <div className="tonight-more">
              <span className="tonight-more-label">Two more for later</span>
              {LATER.map(({ anime, why, score }) => (
                <Row
                  key={anime.key}
                  className="tonight-row"
                  pad={0}
                  lead={
                    <span className="tonight-row-art">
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
                  }
                  title={anime.title}
                  subtitle={why}
                  meta={<span className="tonight-row-score">{score}</span>}
                />
              ))}
            </div>
          </div>
        </Window>
      )}
    </Stage>
  );
}
