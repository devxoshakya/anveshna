"use client";

import type { RepoStats } from "@/lib/github";
import { SiteNav } from "./nav/SiteNav";
import { CommandPalette } from "./nav/CommandPalette";
import { HeroSection } from "./sections/HeroSection";
import { PlayerSection } from "./sections/PlayerSection";
import { PippoSection } from "./sections/PippoSection";
import { QuietSection } from "./sections/quiet/QuietSection";
import { InterludeSection } from "./sections/InterludeSection";
import { ShelfSection } from "./sections/ShelfSection";
import { CtaSection } from "./sections/CtaSection";
import { LandingFooter } from "./sections/LandingFooter";
import "./landing.css";

export default function LandingPage({
  repoStats,
}: {
  repoStats?: RepoStats | null;
}) {
  return (
    <main className="lp" id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Anveshna",
            url: "https://anveshna.devxoshakya.xyz",
            applicationCategory: "EntertainmentApplication",
            operatingSystem: "Web",
            description:
              "A quieter home for anime. An endless shelf, a player that gets out of the way, and Pippo, a guide that remembers where you left off.",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
          }),
        }}
      />
      <a className="lp-skip" href="#main-content">
        Skip to content
      </a>
      <SiteNav />

      <HeroSection />
      <PlayerSection />
      <PippoSection />
      <QuietSection repoStats={repoStats} />
      <InterludeSection />
      <ShelfSection />
      <CtaSection />
      <LandingFooter />

      <CommandPalette />
    </main>
  );
}
