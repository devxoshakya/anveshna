import type { RepoStats } from "@/lib/github";
import { Reveal } from "../../ui/Reveal";
import { CollectionTile } from "./CollectionTile";
import { ContinueTile } from "./ContinueTile";
import { LanguagesTile } from "./LanguagesTile";
import { MoodTile } from "./MoodTile";
import { MetricsTile } from "./MetricsTile";
import { SourceTile } from "./SourceTile";

export function QuietSection({
  repoStats,
}: {
  repoStats?: RepoStats | null;
}) {
  return (
    <section className="lp-section" id="quiet">
      <div className="lp-shell">
        <Reveal className="lp-section__head">
          <h2 className="lp-h2">
            Built for the way you
            <br />
            <em>actually</em> watch.
          </h2>
          <p className="lp-body lp-body--wide">
            The small things that keep the app out of the way.
          </p>
        </Reveal>

        <div className="lp-bento">
          <Reveal className="lp-tile lp-tile--collection" delay={0.04}>
            <CollectionTile />
          </Reveal>

          <Reveal className="lp-tile lp-tile--continue" delay={0.1}>
            <ContinueTile />
          </Reveal>

          <Reveal className="lp-tile lp-tile--languages" delay={0.1}>
            <LanguagesTile />
          </Reveal>

          <Reveal className="lp-tile lp-tile--mood" delay={0.14}>
            <MoodTile />
          </Reveal>

          <Reveal className="lp-tile lp-tile--metrics" delay={0.04}>
            <MetricsTile />
          </Reveal>

          <Reveal className="lp-tile lp-tile--source" delay={0.1}>
            <SourceTile repoStats={repoStats} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
