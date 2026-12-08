import { test, expect } from 'bun:test';
import { render } from '@testing-library/react';
import { UnreleasedHero } from '@/components/watch/UnreleasedHero';

test('shows a release placeholder when there is no trailer', () => {
  const { container } = render(
    <UnreleasedHero
      anime={{
        id: 1,
        format: 'TV',
        status: 'NOT_YET_RELEASED',
        title: { english: 'Upcoming Show' },
      }}
    />,
  );

  expect(container.textContent).toContain('TBA');
  expect(container.textContent).toContain('Not Yet Released');
  expect(container.querySelector('iframe')).toBeNull();
});

test('shows a full release date when one is provided', () => {
  const { container } = render(
    <UnreleasedHero
      anime={{
        id: 3,
        format: 'TV',
        status: 'NOT_YET_RELEASED',
        startDate: '2027-05-14',
        title: { english: 'Dated Show' },
      }}
    />,
  );

  expect(container.textContent).toContain('Release Date');
  expect(container.textContent).toContain('May 14, 2027');
});

test('shows the trailer when one is available', () => {
  const { container } = render(
    <UnreleasedHero
      anime={{
        id: 2,
        format: 'MOVIE',
        status: 'NOT_YET_RELEASED',
        releaseDate: '2027-05',
        title: { english: 'Upcoming Movie' },
        trailer: { id: 'abc123' },
      }}
    />,
  );

  expect(container.textContent).toContain('2027');
  expect(container.textContent).toContain('Not Yet Released');
  expect(container.querySelector('iframe')?.getAttribute('src')).toContain(
    'abc123',
  );
});
