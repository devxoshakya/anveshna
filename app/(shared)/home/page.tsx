"use client";

import CategoryNavigation from "@/components/home/category-nav";
import { HomeAnimeGrid } from "@/components/home/home-anime-grid";
import {
  HomeContent,
  HomeError,
  HomeLayout,
  HomeMainColumn,
  HomeSidebarColumn,
} from "@/components/home/home-layout";
import { HomeSideBar } from "@/components/home/HomeCardList";
import PaginationComponent from "@/components/home/pagination-component";
import WatchHistorySlider from "@/components/home/watch-history-slider";
import { HomeCarousel } from "@/components/layout/home-slide";
import { useHomeFeed, type HomeSections } from "@/hooks/useHomeFeed";
import { isHomeTab, useHomeTab, type HomeTab } from "@/hooks/useHomeTab";
import { useWindowWidth } from "@/hooks/useWindowWidth";
import { currentSeason, nextSeason } from "@/lib/calendar";
import { useEffect, useState } from "react";

const DOCUMENT_TITLE =
  "Anveshna. | Watch Anime Online, Free Anime Streaming";

const SECTION_BY_TAB: Record<HomeTab, keyof HomeSections> = {
  TRENDING: "trending",
  POPULAR: "popular",
  "TOP RATED": "topRated",
};

export default function HomePage() {
  const width = useWindowWidth();
  const itemsCount = width > 500 ? 24 : 15;
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useHomeTab();
  const { sections, loading, error } = useHomeFeed(currentPage, itemsCount);
  const season = nextSeason(currentSeason(new Date()));

  useEffect(() => {
    document.title = DOCUMENT_TITLE;
  }, []);

  const handleTabChange = (tab: string) => {
    if (isHomeTab(tab)) setActiveTab(tab);
  };

  return (
    <HomeLayout>
      {error && (
        <HomeError title="Error Message">
          <p>ERROR: {error}</p>
        </HomeError>
      )}

      <HomeCarousel data={sections.trending} loading={loading} />
      <CategoryNavigation />

      <WatchHistorySlider />
      <HomeContent>
        <HomeMainColumn>
          <PaginationComponent
            totalPages={10}
            initialPage={1}
            initialTab="TRENDING"
            onPageChange={setCurrentPage}
            onTabChange={handleTabChange}
          />
          <div>
            <HomeAnimeGrid
              anime={sections[SECTION_BY_TAB[activeTab]]}
              loading={loading}
              hasError={Boolean(error)}
              count={itemsCount}
            />
          </div>
        </HomeMainColumn>

        <HomeSidebarColumn>
          <HomeSideBar title="TOP AIRING" animeData={sections.topAiring} />
          <div className="w-full h-8 md:h-10 border-1 rounded-md bg-list-background"></div>
          <HomeSideBar
            title={`UPCOMING ${season}`}
            animeData={sections.upcoming}
          />
        </HomeSidebarColumn>
      </HomeContent>
    </HomeLayout>
  );
}
