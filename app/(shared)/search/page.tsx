"use client";

import { CardGrid, StyledCardGrid } from "@/components/cards/CardGrid";
import { SearchFilters } from "@/components/layout/SearchFilter";
import { SkeletonCard } from "@/components/skeletons/skeletons";
import { useSearchResults } from "@/hooks/useSearchResults";
import { useSearchState } from "@/hooks/useSearchState";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import styled from "styled-components";

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 4rem;

  /* Hide scrollbars */
  -ms-overflow-style: none; /* IE and Edge */
  scrollbar-width: none; /* Firefox */
  &::-webkit-scrollbar {
    display: none; /* Chrome, Safari and Opera */
  }

  @media (min-width: 1500px) {
    margin-left: 8rem;
    margin-right: 8rem;
    margin-top: 2rem;
  }
`;

const Search = () => {
  const searchParams = useSearchParams();
  const query = searchParams.get("query") || "";
  const { filters, updateFilter, resetFilters } = useSearchState();
  const { results, loading, loadingMore, hasNextPage, loadMore } =
    useSearchResults(filters, query);

  useEffect(() => {
    const timeout = setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 350);

    return () => clearTimeout(timeout);
  }, [filters, query]);

  return (
    <Container>
      <SearchFilters
        filters={filters}
        onChange={updateFilter}
        onReset={resetFilters}
      />

      <div className="px-3 sm:px-4 md:px-0">
        {loading ? (
          <StyledCardGrid>
            {Array.from({ length: 17 }).map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </StyledCardGrid>
        ) : (
          <CardGrid
            animeData={results}
            hasNextPage={hasNextPage}
            onLoadMore={loadMore}
          />
        )}
        {!loading && !loadingMore && results.length === 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "10vh",
              fontWeight: "bold",
              fontSize: "1.5rem",
            }}
          >
            No Results
          </div>
        )}
      </div>
    </Container>
  );
};

const SearchPageLoading = () => (
  <Container>
    <StyledCardGrid className="px-3 sm:px-4 md:px-0">
      {Array.from({ length: 17 }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </StyledCardGrid>
  </Container>
);

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchPageLoading />}>
      <Search />
    </Suspense>
  );
}
