import { test, expect } from 'bun:test';
import { fireEvent, render } from '@testing-library/react';
import { SearchPreview, type SearchPreviewResult } from '@/components/layout/SearchPreview';

const results: SearchPreviewResult[] = [
  {
    id: 1,
    title: { english: 'Attack on Titan' },
    year: 2013,
    type: 'ANIME',
    format: 'TV',
    totalEpisodes: 25,
    rating: 85,
    image: 'https://example.com/cover.jpg',
  },
];

test('renders result metadata and handles view all', () => {
  let viewedAll = false;

  const { container, getByText } = render(
    <SearchPreview
      results={results}
      query="attack"
      selectedIndex={0}
      loading={false}
      onSelect={() => {}}
      onHover={() => {}}
      onViewAll={() => {
        viewedAll = true;
      }}
    />,
  );

  expect(container.textContent).toContain('Attack on Titan');
  expect(container.textContent).toContain('2013');
  expect(container.textContent).toContain('TV');
  expect(container.textContent).toContain('25');
  expect(container.textContent).toContain('85');

  fireEvent.click(getByText('View all'));
  expect(viewedAll).toBe(true);
});
