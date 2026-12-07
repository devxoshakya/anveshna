import { CardGrid } from "@/components/cards/CardGrid";
import AILoadingState from "@/components/kokonutui/ai-loading";
import { useIsMobile } from "@/hooks/use-mobile";
import type { AnimeRecommendation } from "@/hooks/useAi";
import type { ChatMode, Message } from "@/types/chat";
import { useEffect, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import { SearchResultCard } from "./SearchResultCard";

export type { Message } from "@/types/chat";

interface ChatMessagesProps {
  messages: Message[];
  isLoading?: boolean;
  currentMode?: ChatMode;
}

function MessageAttachments({ files }: { files: File[] }) {
  const urls = useMemo(
    () => files.map((file) => URL.createObjectURL(file)),
    [files],
  );

  useEffect(
    () => () => urls.forEach((url) => URL.revokeObjectURL(url)),
    [urls],
  );

  return (
    <>
      {files.map((file, index) => (
        <div key={`${file.name}-${index}`} className="relative">
          <img
            src={urls[index]}
            alt={file.name}
            className="w-full rounded-2xl object-contain max-h-96"
          />
        </div>
      ))}
    </>
  );
}

function RecommendationGrid({
  recommendations,
  isMobile,
}: {
  recommendations: AnimeRecommendation[];
  isMobile: boolean;
}) {
  const animeData = [...recommendations]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, isMobile ? 9 : 12)
    .map((recommendation) => ({
      id: recommendation.id,
      title: {
        romaji: recommendation.title?.romaji,
        english: recommendation.title?.english,
        native: recommendation.title?.native,
        userPreferred:
          recommendation.title?.userPreferred || recommendation.title?.romaji,
      },
      image: recommendation.image || recommendation.cover,
      cover: recommendation.cover || recommendation.image,
      color: recommendation.color,
      status: recommendation.status,
      releaseDate:
        recommendation.releaseDate ||
        recommendation.seasonYear?.toString() ||
        recommendation.startDate?.year?.toString(),
      totalEpisodes: recommendation.episodes,
      rating: recommendation.rating,
      type: recommendation.type,
    }));

  return (
    <CardGrid
      animeData={animeData}
      hasNextPage={false}
      onLoadMore={() => {}}
    />
  );
}

export const ChatMessages = ({
  messages,
  isLoading,
  currentMode = "chat",
}: ChatMessagesProps) => {
  const isMobile = useIsMobile();
  const hasStreamingMessage = messages.some(
    (message) => message.isStreaming && message.content.length > 0,
  );
  const shouldShowLoader = isLoading && !hasStreamingMessage;

  return (
    <div className="space-y-6 px-2">
      {messages.map((message) => {
        const hasFiles = message.files && message.files.length > 0;
        const hasContent = message.content && message.content.trim().length > 0;
        const hasAnimeData =
          message.animeData && message.role === "assistant";
        const hasRecommendationData =
          message.recommendationData && message.role === "assistant";

        return (
          <div key={message.id} className="w-full space-y-3">
            {hasFiles && (
              <div
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                } w-full`}
              >
                <div
                  className={`${
                    message.role === "user"
                      ? "max-w-[70%] md:max-w-[55%]"
                      : "max-w-[85%]"
                  } flex flex-col gap-2`}
                >
                  <MessageAttachments files={message.files!} />
                </div>
              </div>
            )}

            {hasAnimeData && message.animeData && (
              <div className="flex justify-start w-full">
                <div className="max-w-[95%] w-full">
                  <SearchResultCard result={message.animeData} />
                </div>
              </div>
            )}

            {hasRecommendationData &&
              message.recommendationData?.recommendation && (
                <div className="flex justify-start w-full">
                  <div className="max-w-[95%] w-full space-y-4">
                    <div className="text-xl md:text-2xl font-bold text-foreground">
                      Anime Recommendations.
                    </div>
                    <RecommendationGrid
                      recommendations={
                        message.recommendationData.recommendation
                      }
                      isMobile={isMobile}
                    />
                  </div>
                </div>
              )}

            {hasContent && !hasAnimeData && !hasRecommendationData && (
              <div
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                } w-full`}
              >
                <div
                  className={`${
                    message.role === "user"
                      ? "max-w-[70%] md:max-w-[55%]"
                      : "max-w-[85%]"
                  } rounded-2xl ${
                    message.role === "user"
                      ? "px-4 py-3"
                      : "px-0 py-0 md:px-4 md:py-3"
                  } ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-background text-foreground"
                  }`}
                >
                  <div className="text-sm md:text-base prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown
                      components={{
                        p: ({ children }) => (
                          <p className="mb-2 last:mb-0">{children}</p>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold">{children}</strong>
                        ),
                        ul: ({ children }) => (
                          <ul className="list-disc pl-4 my-2">{children}</ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal pl-4 my-2">{children}</ol>
                        ),
                        li: ({ children }) => (
                          <li className="mb-1">{children}</li>
                        ),
                        code: ({ children }) => (
                          <code className="bg-muted/50 px-1 py-0.5 rounded text-xs">
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>

                    {message.isStreaming && (
                      <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse" />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {shouldShowLoader && (
        <div className="flex justify-start w-full">
          <div className="max-w-full rounded-2xl p-4">
            <AILoadingState mode={currentMode} />
          </div>
        </div>
      )}
    </div>
  );
};
