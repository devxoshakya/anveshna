import {
  ArrowUpRight,
  Boxes,
  Eye,
  GitFork,
  Github,
  Star,
  Users,
} from "lucide-react";
import type { RepoStats } from "@/lib/github";

function formatCount(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  if (value < 1000) return String(value);
  const short = value / 1000;
  return `${short >= 10 ? Math.round(short) : short.toFixed(1).replace(/\.0$/, "")}k`;
}

export function SourceTile({ repoStats }: { repoStats?: RepoStats | null }) {
  return (
    <>
      <div className="lp-source__lead">
        <div className="lp-source__head">
          <h3 className="lp-tile__title">Built in the open.</h3>
          <a
            className="lp-source__link"
            href="https://github.com/devxoshakya/anveshna"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Github size={13} strokeWidth={1.8} aria-hidden />
            GitHub
            <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden />
          </a>
        </div>

        <p className="lp-tile__body">
          A small project with a long memory. Every quiet part is in the
          repository.
        </p>

        <div className="lp-source__deploy">
          <div className="lp-source__deploy-copy">
            <span className="lp-source__deploy-label">Self-host</span>
            <span className="lp-source__deploy-note">
              Diploi · Finland · zero config
            </span>
          </div>
          <a
            className="lp-deploy__button"
            href="https://diploi.com/launch/devxoshakya/anveshna"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Deploy Anveshna on Diploi"
          >
            <Boxes size={13} strokeWidth={1.8} aria-hidden />
            Deploy
            <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden />
          </a>
        </div>
      </div>

      <div className="lp-source__proof">
        <div className="lp-source__stats">
          <span>
            <Star size={12} aria-hidden />
            <strong>{formatCount(repoStats?.stars)}</strong>
            <small>stars</small>
          </span>
          <span>
            <GitFork size={12} aria-hidden />
            <strong>{formatCount(repoStats?.forks)}</strong>
            <small>forks</small>
          </span>
          <span>
            <Eye size={12} aria-hidden />
            <strong>{formatCount(repoStats?.watching)}</strong>
            <small>watching</small>
          </span>
          <span>
            <Users size={12} aria-hidden />
            <strong>{formatCount(repoStats?.contributors)}</strong>
            <small>contributors</small>
          </span>
        </div>
        <div className="lp-source__graph" aria-hidden>
          {Array.from({ length: 196 }, (_, i) => {
            const v = (i * 13) % 17;
            return (
              <i
                key={i}
                data-level={v < 8 ? 0 : v < 12 ? 1 : v < 15 ? 2 : 3}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
