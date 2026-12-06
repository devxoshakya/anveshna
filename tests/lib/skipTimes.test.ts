import { test, expect } from 'bun:test';
import { generateSkipTimesVtt, toSkipTimes } from '@/lib/skipTimes';

test('converts intro/outro to skip times and builds VTT chapters', () => {
    const skipTimes = toSkipTimes(
        { start: 10, end: 20 },
        { start: 100, end: 110 },
    );

    expect(skipTimes).toHaveLength(2);

    const vtt = generateSkipTimesVtt(skipTimes, 120, 'Show - Episode 1');

    expect(vtt).toContain('00:10 --> 00:20');
    expect(vtt).toContain('Opening');
    expect(vtt).toContain('01:40 --> 01:50');
    expect(vtt).toContain('Outro');
    expect(vtt).toContain('01:50 --> 02:00');
});

test('returns an empty chapter list when there are no skip times', () => {
    expect(toSkipTimes()).toEqual([]);
    expect(generateSkipTimesVtt([], 120, 'Show')).toBe('WEBVTT\n\n');
});
