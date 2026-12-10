import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import { FaPlay, FaThList, FaTh, FaSearch, FaImage, FaClosedCaptioning, FaMicrophone, FaBell } from 'react-icons/fa';
import { AppSelect } from '@/components/ui/app-select';
import { formatDate } from '@/lib/calendar';

interface Props {
  animeId: string | undefined;
  episodes: any[];
  selectedEpisodeId: string;
  onEpisodeSelect: (id: string) => void;
  nextAiringEpisode?: {
    episode: number;
    airingAt: number;
  } | null;
}

function formatCountdown(ms: number) {
  const minutes = Math.floor(ms / 60_000);
  const days = Math.floor(minutes / 1_440);
  const hours = Math.floor((minutes % 1_440) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes % 60}m`;
  return `${Math.max(minutes, 1)}m`;
}

function NextEpisodeCountdown({ next }: { next: NonNullable<Props['nextAiringEpisode']> }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const airsAt = next.airingAt * 1000;
  if (!airsAt || airsAt <= now) return null;

  const date = new Date(airsAt);
  const when = `${date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })}, ${date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })}`;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-center gap-1 border-t border-border bg-secondary px-3 py-2 text-center text-sm">
      <span className="inline-flex items-center gap-1.5">
        <FaBell aria-hidden="true" />
        <span className="font-semibold">Episode {next.episode}</span>
        <span>in {formatCountdown(airsAt - now)}</span>
      </span>
      <span className="opacity-70">· {when}</span>
    </div>
  );
}

function EpisodeTracks({ episode }: { episode: any }) {
  if (!episode.sub && !episode.dub) return null;

  return (
    <span className="flex items-center gap-1.5 text-[0.7rem] opacity-70">
      {episode.sub && <FaClosedCaptioning aria-label="Subtitles" />}
      {episode.dub && <FaMicrophone aria-label="Dub" />}
    </span>
  );
}

function EpisodeRow({
  episode,
  variant,
}: {
  episode: any;
  variant: 'list' | 'imageList';
}) {
  const date = formatDate(episode.aired || episode.createdAt, 'short');

  if (variant === 'imageList') {
    return (
      <div className="flex w-full items-stretch gap-3 text-left">
        <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-md border border-border bg-muted max-sm:w-28">
          {episode.image && (
            <img
              src={episode.image}
              alt={`Episode ${episode.number} thumbnail`}
              className="h-full w-full object-cover"
            />
          )}
          <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">
            EP {episode.number}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{episode.title}</p>
            {episode.description && (
              <p className="line-clamp-2 text-xs opacity-70">
                {episode.description}
              </p>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 text-xs opacity-70">
            <EpisodeTracks episode={episode} />
            {date && <span className="shrink-0">{date}</span>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center gap-3 px-1 text-left">
      <span className="shrink-0 text-[0.7rem] font-semibold opacity-80">
        EP {episode.number}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{episode.title}</p>
        <EpisodeTracks episode={episode} />
      </div>
      {date && <span className="shrink-0 text-xs opacity-60">{date}</span>}
    </div>
  );
}

export const EpisodeList: React.FC<Props> = ({
  animeId,
  episodes,
  selectedEpisodeId,
  onEpisodeSelect,
  nextAiringEpisode,
}) => {
  // State for interval, layout, user layout preference, search term, and watched episodes
  const episodeGridRef = useRef<HTMLDivElement>(null);
  const episodeRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const [interval, setInterval] = useState<[number, number]>([0, 99]);
  const [isRowLayout, setIsRowLayout] = useState(true);
  const [userLayoutPreference, setUserLayoutPreference] = useState<
    boolean | null
  >(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [watchedEpisodes, setWatchedEpisodes] = useState<any[]>([]);
  const defaultLayoutMode = episodes.every((episode) => episode.title)
    ? 'list'
    : 'grid';
  const [displayMode, setDisplayMode] = useState<'list' | 'grid' | 'imageList'>(
    () => {
      const savedMode = animeId
        ? localStorage.getItem(`listLayout-[${animeId}]`)
        : null;
      return (savedMode as 'list' | 'grid' | 'imageList') || defaultLayoutMode;
    },
  );

  const [selectionInitiatedByUser, setSelectionInitiatedByUser] =
    useState(false);

  // Persist watched episodes once per change. Storage writes must not live
  // inside a state updater because React may invoke it more than once.
  const watchedOwnerRef = useRef<string | null>(null);
  useEffect(() => {
    if (!animeId || watchedEpisodes.length === 0) return;
    // Skip the commit where animeId changed but the list has not been reloaded.
    if (watchedOwnerRef.current !== animeId) return;

    localStorage.setItem(
      `watched-episodes-${animeId}`,
      JSON.stringify(watchedEpisodes),
    );

    let allWatched: Record<string, any[]> = {};
    try {
      allWatched = JSON.parse(localStorage.getItem('watched-episodes') || '{}');
    } catch {
      allWatched = {};
    }
    allWatched[animeId] = watchedEpisodes;
    localStorage.setItem('watched-episodes', JSON.stringify(allWatched));
  }, [animeId, watchedEpisodes]);

  // Persist the per-anime layout choice.
  useEffect(() => {
    if (animeId) {
      localStorage.setItem(`listLayout-[${animeId}]`, displayMode);
    }
  }, [animeId, displayMode]);

  // Reset per-anime view state and load its watched episodes.
  useEffect(() => {
    if (!animeId) return;

    watchedOwnerRef.current = animeId;
    setSearchTerm('');
    setSelectionInitiatedByUser(false);
    setInterval([0, 99]);

    const savedMode = localStorage.getItem(`listLayout-[${animeId}]`);
    if (
      savedMode === 'list' ||
      savedMode === 'grid' ||
      savedMode === 'imageList'
    ) {
      setDisplayMode(savedMode);
    }

    let watchedForAnime: any[] = [];
    try {
      const watched = JSON.parse(
        localStorage.getItem('watched-episodes') || '{}',
      );
      if (Array.isArray(watched[animeId])) watchedForAnime = watched[animeId];
    } catch {
      watchedForAnime = [];
    }
    setWatchedEpisodes(watchedForAnime);
  }, [animeId]);

  // Function to mark an episode as watched
  const markEpisodeAsWatched = useCallback(
    (id: string) => {
      if (!animeId) return;

      setWatchedEpisodes((prevWatchedEpisodes) => {
        if (prevWatchedEpisodes.some((episode) => episode.id === id)) {
          return prevWatchedEpisodes;
        }

        const selectedEpisode = episodes.find((episode) => episode.id === id);
        return selectedEpisode
          ? [...prevWatchedEpisodes, selectedEpisode]
          : prevWatchedEpisodes;
      });
    },
    [episodes, animeId],
  );

  const handleEpisodeSelect = useCallback(
    (id: string) => {
      setSelectionInitiatedByUser(true);
      markEpisodeAsWatched(id); // Mark the episode as watched
      onEpisodeSelect(id);
    },
    [onEpisodeSelect, markEpisodeAsWatched],
  );

  // Update watched episodes when a new episode is selected or visited
  useEffect(() => {
    if (selectedEpisodeId && !selectionInitiatedByUser) {
      markEpisodeAsWatched(selectedEpisodeId);
    }
  }, [selectedEpisodeId, selectionInitiatedByUser, markEpisodeAsWatched]);

  // Generate interval options
  const intervalOptions = useMemo(() => {
    return episodes.reduce<{ start: number; end: number }[]>(
      (options, _, index) => {
        if (index % 100 === 0) {
          const start = index;
          const end = Math.min(index + 99, episodes.length - 1);
          options.push({ start, end });
        }
        return options;
      },
      [],
    );
  }, [episodes]);

  // Handle interval change
  const handleIntervalChange = useCallback((value: string) => {
    const [start, end] = value.split('-').map(Number);
    setInterval([start, end]);
  }, []);

  // Toggle layout preference
  const toggleLayoutPreference = useCallback(() => {
    setDisplayMode((prevMode) => {
      const nextMode =
        prevMode === 'list'
          ? 'grid'
          : prevMode === 'grid'
            ? 'imageList'
            : 'list';
      if (animeId) {
        localStorage.setItem(`listLayout-[${animeId}]`, nextMode);
      }
      return nextMode;
    });
  }, [animeId]);

  // Filter episodes based on search input
  const filteredEpisodes = useMemo(() => {
    const searchQuery = searchTerm.toLowerCase();
    return episodes.filter(
      (episode) =>
        episode.title?.toLowerCase().includes(searchQuery) ||
        episode.number.toString().includes(searchQuery),
    );
  }, [episodes, searchTerm]);

  // Apply the interval to the filtered episodes
  const displayedEpisodes = useMemo(() => {
    if (!searchTerm) {
      // If there's no search term, apply interval to all episodes
      return episodes.slice(interval[0], interval[1] + 1);
    }
    // If there is a search term, display filtered episodes without applying interval
    return filteredEpisodes;
  }, [episodes, filteredEpisodes, interval, searchTerm]);

  // Determine layout based on episodes and user preference
  useEffect(() => {
    const allTitlesNull = episodes.every((episode) => episode.title === null);
    const defaultLayout = episodes.length <= 26 && !allTitlesNull;

    setIsRowLayout(
      userLayoutPreference !== null ? userLayoutPreference : defaultLayout,
    );

    // Find the selected episode
    if (!selectionInitiatedByUser) {
      const selectedEpisode = episodes.find(
        (episode) => episode.id === selectedEpisodeId,
      );
      if (selectedEpisode) {
        // Find the interval containing the selected episode
        for (let i = 0; i < intervalOptions.length; i++) {
          const { start, end } = intervalOptions[i];
          if (
            selectedEpisode.number >= start + 1 &&
            selectedEpisode.number <= end + 1
          ) {
            setInterval([start, end]);
            break;
          }
        }
      }
    }
  }, [
    episodes,
    userLayoutPreference,
    selectedEpisodeId,
    intervalOptions,
    selectionInitiatedByUser,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (
        selectedEpisodeId &&
        episodeRefs.current[selectedEpisodeId] &&
        episodeGridRef.current &&
        !selectionInitiatedByUser
      ) {
        const episodeElement = episodeRefs.current[selectedEpisodeId];
        const container = episodeGridRef.current;

        // Ensure episodeElement is not null before proceeding
        if (episodeElement && container) {
          // Calculate episode's top position relative to the container
          const episodeTop =
            episodeElement.getBoundingClientRect().top -
            container.getBoundingClientRect().top;

          // Calculate the desired scroll position to center the episode in the container
          const episodeHeight = episodeElement.offsetHeight;
          const containerHeight = container.offsetHeight;
          const desiredScrollPosition =
            episodeTop + episodeHeight / 2 - containerHeight / 2;

          container.scrollTo({
            top: desiredScrollPosition,
            behavior: 'smooth',
          });

          setSelectionInitiatedByUser(false);
        }
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [selectedEpisodeId, episodes, displayMode, selectionInitiatedByUser]);

  // Render the EpisodeList component
  return (
    <div className="bg-card text-foreground rounded-lg overflow-hidden h-full grow flex flex-col max-xl:max-h-72 xl:max-h-full max-sm:h-auto">
      {/* Controls Container */}
      <div className="flex items-center justify-between gap-1 bg-secondary border-b-2 border-border py-1">
        <AppSelect
          ariaLabel="Episode range"
          className="w-[7.25rem] shrink-0"
          compact
          onChange={handleIntervalChange}
          options={intervalOptions.map(({ start, end }) => ({
            value: `${start}-${end}`,
            label: `EPS ${start + 1} - ${end + 1}`,
          }))}
          value={`${interval[0]}-${interval[1]}`}
        />

        <div className="flex min-w-0 flex-1 items-center bg-secondary border border-border px-1.5 py-2 gap-1 mx-2 rounded-lg transition-colors hover:bg-muted focus-within:bg-muted">
          <div className="text-foreground opacity-50 text-xs transition-opacity max-md:hidden">
            <FaSearch />
          </div>
          <input
            type="text"
            placeholder="Filter episodes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-none text-sm bg-transparent text-foreground outline-none w-full placeholder:text-muted-foreground"
          />
        </div>

        <button
          onClick={toggleLayoutPreference}
          aria-label="Change episode layout"
          className="bg-secondary border border-border px-2 py-1.5 mr-2 cursor-pointer text-foreground rounded-sm transition-colors hover:bg-muted focus:bg-muted active:bg-muted"
        >
          {displayMode === 'list' && <FaThList />}
          {displayMode === 'grid' && <FaTh />}
          {displayMode === 'imageList' && <FaImage />}
        </button>
      </div>

      {/* Episode Grid */}
      <div
        key={`episode-grid-${displayMode}`}
        className={`grid gap-1 p-2 overflow-y-auto grow content-start ${
          displayMode === 'list' || displayMode === 'imageList'
            ? 'grid-cols-1'
            : 'grid-cols-5 auto-rows-[2.25rem]'
        }`}
        ref={episodeGridRef}
      >
        {displayedEpisodes.map((episode) => {
          const isSelected = episode.id === selectedEpisodeId;
          const isWatched = watchedEpisodes.some((e) => e.id === episode.id);
          const isRowLayout = displayMode === 'list' || displayMode === 'imageList';

          // Dynamic button classes based on state
          const getButtonClasses = () => {
            const baseClasses = "rounded-sm border-1 transition-colors flex items-center justify-center";
            
            if (isSelected) {
              return `${baseClasses} bg-primary text-primary-foreground border-primary hover:brightness-110`;
            } else if (isWatched) {
              return `${baseClasses} bg-primary/10 text-foreground border-primary/40 hover:brightness-110`;
            } else {
              return `${baseClasses} bg-muted text-muted-foreground border-border hover:bg-accent hover:text-accent-foreground hover:border-primary hover:brightness-105`;
            }
          };

          const paddingClasses = isRowLayout ? 'p-2' : 'p-1';
          const textAlignClasses = isRowLayout ? 'text-left' : 'text-center';
          const flexClasses = isRowLayout ? 'justify-between' : 'justify-center';

          return (
            <button
              key={episode.id}
              className={`${getButtonClasses()} ${paddingClasses} ${textAlignClasses} ${flexClasses} items-center flex`}
              onClick={() => handleEpisodeSelect(episode.id)}
              aria-selected={isSelected}
              ref={(el) => {
                episodeRefs.current[episode.id] = el;
              }}
            >
              {displayMode === 'imageList' || displayMode === 'list' ? (
                <EpisodeRow episode={episode} variant={displayMode} />
              ) : (
                <div className="flex flex-col justify-center items-center h-full">
                  {isSelected ? <FaPlay /> : <span>{episode.number}</span>}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {nextAiringEpisode ? (
        <NextEpisodeCountdown key={nextAiringEpisode.airingAt} next={nextAiringEpisode} />
      ) : null}
    </div>
  );
};