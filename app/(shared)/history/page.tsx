"use client";

import { HistoryCard } from "@/components/history/HistoryCard";
import { AppSelect } from "@/components/ui/app-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWatchHistory } from "@/hooks/useWatchHistory";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type SortBy = "recent" | "title";

export default function HistoryPage() {
  const { entries, removeEntry, clearAll } = useWatchHistory();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("continue");
  const [sortBy, setSortBy] = useState<SortBy>("recent");

  const watchHistoryItems = useMemo(() => {
    const items = searchQuery
      ? entries.filter((entry) =>
          entry.animeTitle
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()),
        )
      : [...entries];

    return items.sort((a, b) =>
      sortBy === "title"
        ? (a.animeTitle || "").localeCompare(b.animeTitle || "")
        : b.timestamp - a.timestamp,
    );
  }, [entries, searchQuery, sortBy]);

  const handleClearAllHistory = () => {
    if (
      confirm(
        "Are you sure you want to clear all watch history? This action cannot be undone.",
      )
    ) {
      clearAll();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8 mt-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Watch History
          </h1>
          <p className="text-muted-foreground">
            Keep track of your anime watching progress and continue where you
            left off
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex flex-wrap gap-3">
            <AppSelect
              ariaLabel="History filter"
              className="w-48"
              onChange={setFilterMode}
              options={[{ value: "continue", label: "Continue Watching" }]}
              value={filterMode}
            />
            <AppSelect
              ariaLabel="Sort watch history"
              className="w-36"
              onChange={(value) => setSortBy(value as SortBy)}
              options={[
                { value: "recent", label: "Last Watched" },
                { value: "title", label: "Title A-Z" },
              ]}
              value={sortBy}
            />
          </div>

          <div className="relative flex-1 max-w-md">
            <Input
              type="text"
              placeholder="Filter by title"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-10"
            />
          </div>

          {watchHistoryItems.length > 0 && (
            <Button
              variant="destructive"
              onClick={handleClearAllHistory}
              size="sm"
              className="h-10"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear All
            </Button>
          )}
        </div>

        {watchHistoryItems.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-muted-foreground text-lg mb-4">
              {searchQuery
                ? "No anime found matching your search"
                : "No watch history found"}
            </div>
            <p className="text-muted-foreground mb-6">
              {searchQuery
                ? "Try searching for a different anime title"
                : "Start watching some anime to see your history here"}
            </p>
            {!searchQuery && (
              <Link href="/home">
                <Button>Browse Anime</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {watchHistoryItems.map((entry) => (
              <HistoryCard
                key={entry.animeId}
                entry={entry}
                onRemove={removeEntry}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
