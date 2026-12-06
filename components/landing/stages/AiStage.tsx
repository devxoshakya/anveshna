"use client";

import {
  Badge,
  Button,
  Collapse,
  Field,
  Stage,
  Stream,
  Text,
  Window,
  type Act,
} from "@/components/stageshow/kit";
import { KeyRound, Play, Send, ThumbsDown, ThumbsUp } from "lucide-react";
import { AI_ANSWER, AI_QUESTION, AI_RECOMMENDATIONS } from "../data/ai";
import { stageTokens } from "./tokens";
import { useStageTheme } from "./theme";
import "./ai-stage.css";

const WORDS = AI_ANSWER.split(" ").length;

const DEMO_KEY = "AIzaSyC8xQ2n4V0mP7kL9dR3tY6wB1sF5hJ2";

type S = {
  draft: string;
  sent: boolean;
  phase: "idle" | "thinking" | "answer";
  words: number;
  cards: boolean;
  keyOpen: boolean;
  key: string;
  saved: boolean;
};

const initial: S = {
  draft: "",
  sent: false,
  phase: "idle",
  words: 0,
  cards: false,
  keyOpen: false,
  key: "",
  saved: false,
};

const poster: S = {
  draft: "",
  sent: true,
  phase: "answer",
  words: WORDS,
  cards: true,
  keyOpen: false,
  key: "",
  saved: true,
};

async function script(a: Act<S>) {
  await a.wait(500);

  await a.move("ai-key-open");
  await a.wait(350);
  await a.click("ai-key-open");
  await a.set({ keyOpen: true });
  await a.wait(550);

  const keyStep = 6;
  for (let i = keyStep; i < DEMO_KEY.length; i += keyStep) {
    a.put({ key: DEMO_KEY.slice(0, i) });
    await a.wait(40);
  }
  await a.put({ key: DEMO_KEY });
  await a.wait(450);

  await a.move("ai-key-save");
  await a.wait(300);
  await a.click("ai-key-save");
  await a.set({ keyOpen: false, saved: true });
  await a.wait(800);

  // Type in small runs rather than character by character. Each state write
  // costs a React render; chunks keep the prompt quick enough to read as a
  // real person typing instead of a stage stuck on its welcome screen.
  const chunk = 7;
  for (let i = chunk; i < AI_QUESTION.length; i += chunk) {
    a.put({ draft: AI_QUESTION.slice(0, i) });
    await a.wait(48);
  }
  await a.put({ draft: AI_QUESTION });
  await a.wait(300);

  await a.put({ sent: true, draft: "" });
  await a.wait(500);
  await a.put({ phase: "thinking" });
  await a.wait(900);

  await a.put({ phase: "answer" });
  for (let i = 2; i <= WORDS; i += 2) {
    a.put({ words: Math.min(i, WORDS) });
    await a.wait(45);
  }
  await a.put({ words: WORDS });

  await a.wait(300);
  await a.put({ cards: true });
  await a.wait(3000);
}

export function AiStage() {
  const theme = useStageTheme();

  return (
    <Stage<S>
      width={680}
      height={490}
      initial={initial}
      poster={poster}
      script={script}
      play="once"
      fill
      theme={theme}
      tokens={stageTokens(theme)}
      fidelity="realistic"
      className="ai-stage"
    >
      {(s) => (
        <Window
          title="Pippo"
          toolbar={
            <Badge
              tone={s.saved ? "success" : "neutral"}
              dot={s.saved}
              className="ai-online"
            >
              {s.saved ? "Gemini" : "BYO-key"}
            </Badge>
          }
          className="ai-window"
          body={{ className: "ai-window-body" }}
        >
          <div className="ai-body">
            <div className="ai-head">
              <img
                src="/pippo-160.png"
                alt=""
                className="ai-avatar"
                draggable={false}
                loading="lazy"
                decoding="async"
                width={160}
                height={160}
              />
              <div className="ai-who">
                <span className="ai-name">Pippo</span>
                <span className="ai-role">
                  {s.saved
                    ? "Anveshna’s AI guide · Gemini connected"
                    : "Anveshna’s AI guide · Bring your own key"}
                </span>
              </div>
              <div className="ai-head-actions">
                <Button
                  variant="secondary"
                  size="small"
                  className="ai-keybtn"
                  icon={<KeyRound size={11} />}
                  data-target="ai-key-open"
                >
                  API key
                </Button>
                <span className="ai-new">New chat</span>
              </div>
            </div>

            <div className="ai-thread">
              <div className="ai-welcome">
                <img
                  src="/pippo-160.png"
                  alt=""
                  className="ai-welcome-mark"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  width={160}
                  height={160}
                />
                <div className="ai-welcome-copy">
                  <span className="ai-welcome-title">Good evening.</span>
                  <span className="ai-welcome-sub">
                    Tell me the mood and I’ll find the fit.
                  </span>
                </div>
              </div>

              <div className="ai-moods" aria-hidden data-hide={s.sent || undefined}>
                <span>slow fantasy</span>
                <span>comfort watch</span>
                <span>a good cry</span>
              </div>

              <div className="ai-sample" data-hide={s.sent || undefined}>
                <span className="ai-sample-q">
                  “Something slow, with magic.”
                </span>
                <span className="ai-sample-a">
                  <b>Frieren.</b> A long road, a quiet grief, and no hurry.
                </span>
              </div>

              <Collapse open={s.sent} reveal="drop" from="below">
                <div className="ai-q">
                  <Text>{AI_QUESTION}</Text>
                </div>
              </Collapse>

              <Collapse open={s.phase === "thinking"}>
                <div className="ai-thinking">
                  <span className="ai-dots" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                  Reading the room
                </div>
              </Collapse>

              <Collapse open={s.phase === "answer"}>
                <div className="ai-a" data-on>
                  <Stream className="ai-stream" text={AI_ANSWER} count={s.words} />

                  <div className="ai-recs" data-on={s.cards || undefined}>
                    {AI_RECOMMENDATIONS.map(({ anime, match, why }) => (
                      <div className="ai-rec" key={anime.key}>
                        <img
                          src={anime.cover}
                          alt=""
                          className="ai-rec-cover"
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                          width={230}
                          height={320}
                        />
                        <div className="ai-rec-copy">
                          <span className="ai-rec-title">{anime.title}</span>
                          <span className="ai-rec-why">{why}</span>
                        </div>
                        <span className="ai-rec-match">{match}%</span>
                      </div>
                    ))}
                  </div>

                  <div className="ai-actions">
                    <Button
                      variant="primary"
                      size="small"
                      icon={<Play size={11} />}
                    >
                      Start Frieren
                    </Button>
                    <Button
                      variant="ghost"
                      size="small"
                      aria-label="Good recommendation"
                      icon={<ThumbsUp size={11} />}
                    />
                    <Button
                      variant="ghost"
                      size="small"
                      aria-label="Bad recommendation"
                      icon={<ThumbsDown size={11} />}
                    />
                    <span className="ai-hint">No spoilers, ever</span>
                  </div>
                </div>
              </Collapse>
            </div>

            <Field
              className="ai-composer"
              value={s.draft}
              placeholder="Ask for a feeling…"
              focused={!s.sent}
              leading={
                <img
                  src="/pippo-160.png"
                  alt=""
                  className="ai-composer-mark"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  width={160}
                  height={160}
                />
              }
              trailing={
                <Button
                  variant="primary"
                  size="small"
                  className="ai-send"
                  aria-label="Send"
                  icon={<Send size={12} />}
                />
              }
            />

            {s.keyOpen && (
              <div className="ai-keylayer">
                <div
                  className="ai-keycard"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Connect Gemini"
                >
                  <div className="ai-keyhead">
                    <span className="ai-keymark">
                      <KeyRound size={15} />
                    </span>
                    <div className="ai-keycopy-block">
                      <span className="ai-keytitle">Connect Gemini</span>
                      <span className="ai-keysub">Bring your own key</span>
                    </div>
                  </div>
                  <p className="ai-keycopy">
                    Pippo uses your Gemini key for this conversation. It stays
                    in your browser, never on our servers.
                  </p>
                  <Field
                    className="ai-keyfield"
                    value={s.key}
                    placeholder="Paste a Gemini API key"
                    focused
                    leading={<KeyRound size={12} />}
                  />
                  <div className="ai-keyfoot">
                    <span className="ai-keynote">Stored locally</span>
                    <div className="ai-keybuttons">
                      <Button
                        variant="ghost"
                        size="small"
                        data-target="ai-key-cancel"
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        size="small"
                        data-target="ai-key-save"
                      >
                        Save key
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </Window>
      )}
    </Stage>
  );
}
