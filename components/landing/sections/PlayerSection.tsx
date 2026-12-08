import { WatchStage } from "../stages/WatchStage";
import { ArrowLink } from "../ui/ArrowLink";
import { Reveal } from "../ui/Reveal";
import { PLAYER_POINTS } from "../data/content";

export function PlayerSection() {
  return (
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
            <div className="lp-demo lp-demo--player" aria-hidden inert>
              <WatchStage />
            </div>
            <div className="lp-caption">
              <span>Skip intro, next episode, in one breath.</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
