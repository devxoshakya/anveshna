import { TonightStage } from "../stages/TonightStage";
import { Reveal } from "../ui/Reveal";
import { MOODS } from "../data/content";
import { openPalette } from "../lib/palette";

export function CtaSection() {
  return (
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
  );
}
