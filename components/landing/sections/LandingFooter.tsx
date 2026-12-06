import Link from "next/link";
import { ArrowUp, Github, User } from "lucide-react";

export function LandingFooter() {
  return (
    <footer className="lp-footer">
      <div className="lp-shell lp-footer__grid">
        <div className="lp-footer__brand">
          <img
            src="/loader-360.png"
            alt="Anveshna"
            draggable={false}
            width={360}
            height={102}
          />
          <p>A careful home for endless anime.</p>
          <span className="lp-footer__note">
            Made slowly, with subtitles on.
          </span>
        </div>

        <div className="lp-footer__col">
          <h4>Explore</h4>
          <Link href="/home">Home</Link>
          <Link href="/trending">Trending</Link>
          <Link href="/search?sort=POPULARITY_DESC&type=ANIME">Search</Link>
          <Link href="/history">History</Link>
        </div>

        <div className="lp-footer__col">
          <h4>Product</h4>
          <Link href="/chat">Pippo</Link>
          <Link href="/about">About</Link>
          <Link href="/privacy-policy">Privacy</Link>
          <Link href="/dmca-policy">DMCA</Link>
        </div>

        <div className="lp-footer__col">
          <h4>Elsewhere</h4>
          <a
            href="https://github.com/devxoshakya/anveshna"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github size={13} strokeWidth={1.8} aria-hidden />
            GitHub
          </a>
          <a
            href="https://github.com/devxoshakya"
            target="_blank"
            rel="noopener noreferrer"
          >
            <User size={13} strokeWidth={1.8} aria-hidden />
            Dev Shakya
          </a>
          <a
            href="https://github.com/akshitasrivastava20"
            target="_blank"
            rel="noopener noreferrer"
          >
            <User size={13} strokeWidth={1.8} aria-hidden />
            Akshita Srivastava
          </a>
        </div>
      </div>

      <div className="lp-shell lp-footer__bottom">
        <span>© 2026 Anveshna. All stories belong to their makers.</span>
        <a href="#top" className="lp-footer__top">
          Back to top
          <ArrowUp size={13} strokeWidth={2} aria-hidden />
        </a>
      </div>
    </footer>
  );
}
