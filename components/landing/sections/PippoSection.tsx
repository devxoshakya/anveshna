import { AiStage } from "../stages/AiStage";
import { ArrowLink } from "../ui/ArrowLink";
import { Reveal } from "../ui/Reveal";
import { PIPPO_POINTS } from "../data/content";

export function PippoSection() {
  return (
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
              Tell Pippo the evening: slow, warm, a little melancholy. It reads
              your history, your pace, and what you have already seen.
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
              <p>
                Pippo runs on your Gemini key. It stays in your browser, not
                ours.
              </p>
            </div>

            <ArrowLink href="/chat" className="lp-feature__link">
              Meet Pippo
            </ArrowLink>
          </Reveal>

          <Reveal className="lp-feature__visual" delay={0.1} blur>
            <div className="lp-demo lp-demo--pippo" aria-hidden inert>
              <AiStage />
            </div>
            <div className="lp-caption">
              <span>Pippo, reading the mood of a Tuesday evening.</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
