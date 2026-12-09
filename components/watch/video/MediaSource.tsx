import React, { useState } from 'react';
import {
  CalendarDays,
  Captions,
  Download,
  Headphones,
  Mic,
  PanelRight,
  Server,
  Share2,
  Users,
} from 'lucide-react';
import { AppSelect } from '@/components/ui/app-select';
import { useUiStore } from '@/lib/stores/ui';
import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/calendar';

interface MediaSourceProps {
  serverName: string;
  setServerName: (serverName: string) => void;
  language: string;
  setLanguage: (language: string) => void;
  episodeId?: string;
  episodeTitle?: string;
  episodeDescription?: string;
  aired?: string;
  sub?: boolean;
  dub?: boolean;
  watching?: number;
  downloadUrl?: string;
}

const SERVERS = [
  { id: 'hls', label: 'Server 1' },
  { id: 'iframe', label: 'Server 2' },
];

interface SourceSelectProps {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; disabled?: boolean }[];
  className?: string;
}

function SourceSelect({
  label,
  icon,
  value,
  onChange,
  options,
  className,
}: SourceSelectProps) {
  return (
    <div className={cn('block min-w-0 flex-1 sm:w-28 sm:flex-none', className)}>
      <span className="mb-1 flex items-center justify-start gap-1.5 pl-[9px] text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
        {icon}
        {label}
      </span>
      <AppSelect
        ariaLabel={label}
        className="w-full"
        compact
        leadingIcon={icon}
        onChange={onChange}
        options={options}
        value={value}
      />
    </div>
  );
}

export const MediaSource: React.FC<MediaSourceProps> = ({
  serverName,
  setServerName,
  language,
  setLanguage,
  episodeId,
  episodeTitle,
  episodeDescription,
  aired,
  sub,
  dub,
  watching,
  downloadUrl,
}) => {
  const [copied, setCopied] = useState(false);
  const playerPanelOpen = useUiStore((state) => state.playerPanelOpen);
  const togglePlayerPanel = useUiStore((state) => state.togglePlayerPanel);

  const title = episodeTitle?.trim();
  const isGenericTitle = !title || /^episode\s+\d+$/i.test(title);
  const heading = isGenericTitle
    ? `Episode ${episodeId || ''}`.trim()
    : `${episodeId ? `${episodeId}. ` : ''}${title}`;
  const date = formatDate(aired, 'short');

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be blocked; leave the URL in the address bar.
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border bg-card p-3 sm:p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h2 className="truncate text-xl font-extrabold sm:text-2xl">
            {heading || 'Episode'}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-1 text-[11px] leading-none text-muted-foreground sm:gap-1.5">
            {date ? (
              <span className="inline-flex h-7 items-center gap-1 rounded border border-border/70 px-2">
                <CalendarDays className="h-3 w-3" />
                {date}
              </span>
            ) : null}
            {sub ? (
              <span className="inline-flex h-7 items-center gap-1 rounded border border-border/70 px-2">
                <Captions className="h-3 w-3" />
                Sub
              </span>
            ) : null}
            {dub ? (
              <span className="inline-flex h-7 items-center gap-1 rounded border border-border/70 px-2">
                <Mic className="h-3 w-3" />
                Dub
              </span>
            ) : null}
            {typeof watching === 'number' ? (
              <span className="inline-flex h-7 items-center gap-1 rounded border border-border/70 px-2">
                <Users className="h-3 w-3" />
                {watching.toLocaleString()} watching
              </span>
            ) : null}
            {downloadUrl ? (
              <a
                href={downloadUrl}
                download
                className="inline-flex h-7 items-center justify-center gap-1.5 rounded border bg-background/60 px-2.5 text-[11px] font-bold transition-colors hover:bg-accent"
              >
                <Download className="h-3 w-3" />
                Download
              </a>
            ) : null}
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex h-7 items-center justify-center gap-1.5 rounded border bg-background/60 px-2.5 text-[11px] font-bold transition-colors hover:bg-accent"
            >
              <Share2 className="h-3 w-3" />
              {copied ? 'Copied' : 'Share'}
            </button>
            <button
              type="button"
              onClick={togglePlayerPanel}
              aria-label={
                playerPanelOpen ? 'Hide episode panel' : 'Show episode panel'
              }
              className="inline-flex h-7 items-center justify-center gap-1.5 rounded border bg-background/60 px-2.5 text-[11px] font-bold transition-colors hover:bg-accent"
            >
              <PanelRight className="h-3 w-3" />
              {playerPanelOpen ? 'Hide list' : 'Show list'}
            </button>
          </div>
        </div>

        <div className="flex w-full shrink-0 items-end gap-2 sm:w-auto">
          <SourceSelect
            label="Audio"
            icon={<Headphones className="h-3 w-3" />}
            value={language}
            onChange={setLanguage}
            options={[
              {
                value: 'sub',
                label: 'Sub',
                disabled: sub === false && language !== 'sub',
              },
              {
                value: 'dub',
                label: 'Dub',
                disabled: !dub && language !== 'dub',
              },
            ]}
          />
          <SourceSelect
            label={`Server (${SERVERS.length})`}
            icon={<Server className="h-3 w-3" />}
            value={serverName}
            onChange={setServerName}
            options={SERVERS.map((server) => ({
              value: server.id,
              label: server.label,
            }))}
          />
        </div>
      </div>

      {episodeDescription ? (
        <div className="-mx-3 -mb-3 mt-2 border-t border-border/60 bg-background/70 px-3 py-2 sm:-mx-4 sm:-mb-4 sm:px-4">
          <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:line-clamp-4">
            {episodeDescription}
          </p>
        </div>
      ) : null}
    </div>
  );
};
