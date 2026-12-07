import { CardGrid, StyledCardGrid } from "@/components/cards/CardGrid";
import { SkeletonCard } from "@/components/skeletons/skeletons";
import type { AnimeSummary } from "@/lib/api";
import styled from "styled-components";

const Section = styled.section`
  padding: 0rem;
  border-radius: var(--radius);
  min-width: 0;
`;

interface HomeAnimeGridProps {
  anime: AnimeSummary[];
  loading: boolean;
  hasError: boolean;
  count: number;
}

export function HomeAnimeGrid({
  anime,
  loading,
  hasError,
  count,
}: HomeAnimeGridProps) {
  return (
    <Section>
      {loading || hasError ? (
        <StyledCardGrid>
          {Array.from({ length: count }, (_, index) => (
            <SkeletonCard key={index} />
          ))}
        </StyledCardGrid>
      ) : (
        <CardGrid animeData={anime} hasNextPage={false} onLoadMore={() => {}} />
      )}
    </Section>
  );
}
