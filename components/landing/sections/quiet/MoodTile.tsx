import { ArrowRight } from "lucide-react";
import { ANIME } from "../../data/anime";
import { MOODS } from "../../data/content";
import { openPalette } from "../../lib/palette";

export function MoodTile() {
  return (
    <>
      <div className="lp-mood__copy">
        <h3 className="lp-tile__title">Start with a feeling.</h3>
        <p className="lp-tile__body">
          Not sure what to watch? Give Pippo a mood. It finds the title, not a
          list.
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
          <span className="lp-mood__answer-why">Quiet fantasy, long memory.</span>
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
    </>
  );
}
