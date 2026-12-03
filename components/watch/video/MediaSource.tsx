import React, { useState } from 'react';
import {
  FaMicrophone,
  FaClosedCaptioning,
  FaBell,
  FaShare,
} from 'react-icons/fa';

// Props interface
interface MediaSourceProps {
  serverName: string;
  setServerName: (serverName: string) => void;
  language: string;
  setLanguage: (language: string) => void;
  episodeId?: string;
  airingTime?: string;
  nextEpisodenumber?: string;
}

const SERVERS = [
  { id: 'hls', label: 'Server 1' },
  { id: 'iframe', label: 'Server 2' },
];

export const MediaSource: React.FC<MediaSourceProps> = ({
  serverName,
  setServerName,
  language,
  setLanguage,
  episodeId,
  airingTime,
  nextEpisodenumber,
}) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleShareClick = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const renderServerRow = (rowLanguage: 'sub' | 'dub') => (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-2 min-w-16">
        {rowLanguage === 'sub' ? (
          <FaClosedCaptioning className="max-sm:mb-0" />
        ) : (
          <FaMicrophone className="max-sm:mb-0" />
        )}
        <span className="font-bold capitalize">{rowLanguage}</span>
      </div>
      <div className="flex gap-2">
        {SERVERS.map((server) => {
          const isActive =
            serverName === server.id && language === rowLanguage;

          return (
            <button
              key={`${server.id}-${rowLanguage}`}
              className={`px-4 py-2 border-none font-bold rounded-lg cursor-pointer transition-all duration-200 text-center hover:scale-105 active:scale-95 ${
                isActive
                  ? 'bg-accent text-accent-foreground'
                  : 'bg-card text-card-foreground hover:bg-accent'
              }`}
              onClick={() => {
                setServerName(server.id);
                setLanguage(rowLanguage);
              }}
            >
              {server.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="flex justify-center mt-4 gap-4 max-lg:flex-col">
      {/* Episode Info Column */}
      <div className="flex-grow bg-card border-2 border-border rounded-lg p-3 max-lg:mr-0">
        {episodeId ? (
          <>
            <h4 className="text-lg font-bold mb-4 max-sm:text-base max-sm:mb-0">
              You're watching <strong>Episode {episodeId}</strong>
              <button
                onClick={handleShareClick}
                className="inline-flex items-center ml-2 p-2 gap-1 text-sm font-bold border-none rounded-lg cursor-pointer bg-card text-card-foreground no-underline transition-all duration-200 hover:bg-accent hover:scale-105 active:scale-95"
              >
                <FaShare className="text-xs" />
              </button>
            </h4>
            {isCopied && <p className="text-sm m-0">Copied to clipboard!</p>}

            <p className="text-sm m-0 max-sm:text-xs">
              If the current server doesn't work, try the other server.
            </p>
          </>
        ) : (
          <p className="text-sm m-0 max-sm:text-xs">
            Loading episode information...
          </p>
        )}
        {airingTime && (
          <p className="text-sm m-0 max-sm:text-xs">
            Episode <strong>{nextEpisodenumber}</strong> will air in{' '}
            <FaBell className="inline" />
            <strong> {airingTime}</strong>.
          </p>
        )}
      </div>

      {/* Media Source Selection */}
      <div className="bg-card border-2 border-border rounded-lg p-4 max-sm:block">
        <div className="flex flex-col gap-4">
          {renderServerRow('sub')}
          {renderServerRow('dub')}
        </div>
      </div>
    </div>
  );
};
