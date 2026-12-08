import styled from "styled-components";

export const HomeLayout = styled.div`
  margin: 0 auto;
  margin-top: 4rem;
  padding-top: 1rem;
  padding-left: 1rem;
  padding-right: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-width: 0;
  width: 100%;

  @media (min-width: 768px) {
    padding-left: 0;
    padding-right: 0;
  }
`;

export const HomeContent = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 24rem;
  gap: 1.5rem;
  min-width: 0;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

export const HomeMainColumn = styled.div`
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  min-width: 0;
  gap: 1rem;
`;

export const HomeSidebarColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
`;

export const HomeError = styled.div<{ title?: string }>`
  background-color: var(--destructive);
  color: var(--destructive-foreground);
  padding: 1rem;
  border-radius: var(--radius);
  margin-top: 1rem;

  &:before {
    content: "${(props) => props.title || "Error"}";
    font-weight: bold;
    display: block;
    margin-bottom: 0.5rem;
  }
`;
