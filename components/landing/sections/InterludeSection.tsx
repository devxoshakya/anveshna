import { LandingVideo } from "../LandingVideo";

export function InterludeSection() {
  return (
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
  );
}
