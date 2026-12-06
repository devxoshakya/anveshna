import Link from "next/link";
import { SHELF_A, SHELF_B, type Anime } from "../data/anime";
import { ArrowLink } from "../ui/ArrowLink";
import { Reveal } from "../ui/Reveal";

function MarqueeRow({ items, slow = false }: { items: Anime[]; slow?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="lp-marquee" data-slow={slow || undefined}>
      <div className="lp-marquee__track">
        {doubled.map((anime, index) => (
          <Link
            href={`/watch/${anime.id}`}
            className="lp-marquee__card"
            key={`${anime.key}-${index}`}
            aria-hidden={index >= items.length || undefined}
            tabIndex={index >= items.length ? -1 : undefined}
          >
            <span className="lp-marquee__art">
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
            <span className="lp-marquee__title">{anime.title}</span>
            <span className="lp-marquee__meta">
              {anime.type} · {anime.year} · ★ {anime.score}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ShelfSection() {
  return (
    <section className="lp-section lp-section--shelf" id="library">
      <div className="lp-shell lp-shelf__head">
        <Reveal>
          <h2 className="lp-h2">
            A shelf that <em>never ends</em>.
          </h2>
          <p className="lp-body lp-body--wide">
            Real covers, real scores, and always another title. The library is
            unlimited, so the evening never runs out.
          </p>
        </Reveal>
        <Reveal delay={0.08} className="lp-shelf__link">
          <ArrowLink href="/search?sort=POPULARITY_DESC&type=ANIME">
            Browse the library
          </ArrowLink>
        </Reveal>
      </div>

      <Reveal delay={0.06} className="lp-shelf__marquees">
        <MarqueeRow items={SHELF_A} />
        <MarqueeRow items={SHELF_B} slow />
      </Reveal>
    </section>
  );
}
