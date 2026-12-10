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
import { useHomeFeed, homeSectionQuery, useHomeSection } from "@/hooks/useHomeFeed";
import {
  HOME_TABS,
  isHomeTab,
  useHomeTab,
  type HomeTab,
} from "@/hooks/useHomeTab";
import { useWindowWidth } from "@/hooks/useWindowWidth";
import { currentSeason, nextSeason } from "@/lib/calendar";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

const DOCUMENT_TITLE =
  "Anveshna. | Watch Anime Online, Free Anime Streaming";

const INITIAL_PAGES: Record<HomeTab, number> = {
  TRENDING: 1,
  POPULAR: 1,
  "TOP RATED": 1,
};

export default function HomePage() {
  const width = useWindowWidth();
  const itemsCount = width > 500 ? 24 : 15;
  const [pages, setPages] = useState(INITIAL_PAGES);
  const [activeTab, setActiveTab] = useHomeTab();
  const {
    topAiring,
    upcoming,
    loading: homeLoading,
    error: homeError,
  } = useHomeFeed();
  const {
    anime,
    pagination,
    loading: sectionLoading,
    error: sectionError,
  } = useHomeSection(activeTab, pages[activeTab], itemsCount);
  const season = nextSeason(currentSeason(new Date()));
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = DOCUMENT_TITLE;
  }, []);

  // Prefetch the other tabs so switching sections is instant.
  useEffect(() => {
    for (const tab of HOME_TABS) {
      if (tab === activeTab) continue;
      void queryClient.prefetchQuery(
        homeSectionQuery(tab, pages[tab], itemsCount),
      );
    }
  }, [activeTab, itemsCount, pages, queryClient]);

  const handleTabChange = (tab: string) => {
    if (isHomeTab(tab)) setActiveTab(tab);
  };

  const handlePageChange = (page: number) => {
    setPages((current) => ({ ...current, [activeTab]: page }));
  };

  return (
    <HomeLayout>
      {(homeError || sectionError) && (
        <HomeError title="Error Message">
          <p>ERROR: {homeError || sectionError}</p>
        </HomeError>
      )}

      <HomeCarousel data={topAiring} loading={homeLoading} />
      <CategoryNavigation />

      <WatchHistorySlider />
      <HomeContent>
        <HomeMainColumn>
          <PaginationComponent
            key={activeTab}
            totalPages={Math.min(pagination?.lastPage || 1, 10)}
            initialPage={pages[activeTab]}
            initialTab={activeTab}
            onPageChange={handlePageChange}
            onTabChange={handleTabChange}
          />
          <div>
            <HomeAnimeGrid
              anime={anime}
              loading={sectionLoading}
              hasError={Boolean(sectionError)}
              count={itemsCount}
            />
          </div>
        </HomeMainColumn>

        <HomeSidebarColumn>
          <HomeSideBar title="TOP AIRING" animeData={topAiring} />
          <div className="w-full h-8 md:h-10 border-1 rounded-md bg-list-background"></div>
          <HomeSideBar
            title={`UPCOMING ${season}`}
            animeData={upcoming}
          />
        </HomeSidebarColumn>
      </HomeContent>
    </HomeLayout>
  );
}
