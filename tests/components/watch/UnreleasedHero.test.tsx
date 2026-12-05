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
