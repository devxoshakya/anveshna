import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LIBRARY } from "../../data/anime";

// Read from the catalog rather than a hardcoded weekly schedule, so the shelf
// does not still claim last season's episode numbers.
const AIRING_NOW = LIBRARY.filter((anime) => anime.status === "Airing");

export function CollectionTile() {
  return (
    <>
      <div className="lp-collection__head">
        <h3 className="lp-collection__title">Airing now</h3>
        <span className="lp-live">
          <i aria-hidden />
          New episodes
        </span>
      </div>
      <div className="lp-collection__grid">
        {AIRING_NOW.slice(0, 6).map((anime) => (
          <Link
            href={`/watch/${anime.id}`}
            className="lp-collection__cover"
            key={anime.key}
          >
            <span className="lp-collection__art">
              <img
                src={anime.cover}
                alt=""
                draggable={false}
                loading="lazy"
                decoding="async"
                width={230}
                height={320}
              />
              <span className="lp-collection__badge">
                <i aria-hidden /> Airing
              </span>
            </span>
            <span className="lp-collection__name">{anime.title}</span>
            <span className="lp-collection__meta">
              {anime.type} · {anime.episodes} eps · ★ {anime.score}
            </span>
          </Link>
        ))}
      </div>
      <div className="lp-collection__foot">
        <span>{AIRING_NOW.length} airing now</span>
        <Link href="/trending" className="lp-collection__link">
          See what’s airing
          <ArrowRight size={13} strokeWidth={1.9} aria-hidden />
        </Link>
      </div>
    </>
  );
}
