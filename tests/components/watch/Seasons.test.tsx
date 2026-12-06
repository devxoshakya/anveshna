import { test, expect } from 'bun:test';
import { render } from '@testing-library/react';
import { Seasons } from '@/components/watch/Seasons';

test('lists relations with direction badges', () => {
  const { container } = render(
    <Seasons
      relations={[
        {
          id: 1,
          relationType: 'PREQUEL',
          format: 'TV',
          year: 2023,
          title: { english: 'Show Season 1' },
          image: 'https://example.com/1.jpg',
        },
        {
          id: 3,
          relationType: 'SEQUEL',
          format: 'TV',
          year: 2025,
          title: { english: 'Show Season 3' },
          image: 'https://example.com/3.jpg',
        },
        {
          id: 4,
          relationType: 'SEQUEL',
          format: 'MOVIE',
          year: 2026,
          title: { english: 'Show Movie' },
          image: 'https://example.com/movie-poster.jpg',
          cover: 'https://example.com/movie-banner.jpg',
        },
      ]}
      current={{
        id: 2,
        format: 'TV',
        year: 2024,
        title: { english: 'Show Season 2' },
        image: 'https://example.com/2.jpg',
      }}
    />,
  );

  expect(container.textContent).toContain('Season 1');
  expect(container.textContent).toContain('Season 2');
  expect(container.textContent).toContain('Season 3');
  expect(container.textContent).toContain('Movie');
  expect(container.textContent).toContain('Previous');
  expect(container.textContent).toContain('Next');
  expect(container.textContent).toContain('Current');
  expect(container.querySelector('img[src="https://example.com/movie-banner.jpg"]')).toBeTruthy();
});
