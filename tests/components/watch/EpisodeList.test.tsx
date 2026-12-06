import { test, expect } from 'bun:test';
import { render } from '@testing-library/react';
import { EpisodeList } from '@/components/watch/EpisodeList';

test('renders EpisodeList component', () => {
    const mockEpisodes = [
        { id: '1', number: 1, title: 'Episode 1', aired: '2026-10-02', sub: true, dub: true },
        { id: '2', number: 2, title: 'Episode 2' }
    ];
    const { container } = render(
        <EpisodeList 
            animeId="1"
            episodes={mockEpisodes} 
            selectedEpisodeId={mockEpisodes[0].id}
            onEpisodeSelect={() => {}}
        />
    );
    expect(container).toBeTruthy();
    expect(container.textContent).toContain('Episode 1');
    expect(container.textContent).toContain('Oct 02, 2026');
});