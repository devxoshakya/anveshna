export type SkipTime = {
  interval: {
    startTime: number;
    endTime: number;
  };
  skipType: string;
};

export type SkipInterval = {
  start: number;
  end: number;
};

export function toSkipTimes(
  intro?: SkipInterval,
  outro?: SkipInterval,
): SkipTime[] {
  const skipTimes: SkipTime[] = [];

  if (intro) {
    skipTimes.push({
      interval: { startTime: intro.start, endTime: intro.end },
      skipType: 'op',
    });
  }

  if (outro) {
    skipTimes.push({
      interval: { startTime: outro.start, endTime: outro.end },
      skipType: 'ed',
    });
  }

  return skipTimes;
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds
    .toString()
    .padStart(2, '0')}`;
}

export function generateSkipTimesVtt(
  skipTimes: SkipTime[],
  totalDuration: number,
  label: string,
): string {
  let vttString = 'WEBVTT\n\n';
  let previousEndTime = 0;

  const sortedSkipTimes = [...skipTimes].sort(
    (a, b) => a.interval.startTime - b.interval.startTime,
  );

  sortedSkipTimes.forEach((skipTime, index) => {
    const { startTime, endTime } = skipTime.interval;
    const skipType =
      skipTime.skipType.toUpperCase() === 'OP' ? 'Opening' : 'Outro';

    // Insert the episode title before the skip time when there is a gap.
    if (previousEndTime < startTime) {
      vttString += `${formatTime(previousEndTime)} --> ${formatTime(
        startTime,
      )}\n`;
      vttString += `${label}\n\n`;
    }

    vttString += `${formatTime(startTime)} --> ${formatTime(endTime)}\n`;
    vttString += `${skipType}\n\n`;
    previousEndTime = endTime;

    // Insert the episode title after the last skip time.
    if (index === sortedSkipTimes.length - 1 && endTime < totalDuration) {
      vttString += `${formatTime(endTime)} --> ${formatTime(
        totalDuration,
      )}\n`;
      vttString += `${label}\n\n`;
    }
  });

  return vttString;
}
