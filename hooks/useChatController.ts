import {
  useAiChat,
  useAnimeIdentification,
  useAnimeRecommendation,
} from "@/hooks/useAi";
import type { ChatMode, Message } from "@/types/chat";
import { useMemo, useRef, useState } from "react";

export function useChatController() {
  const {
    messages: aiMessages,
    isLoading: isAiLoading,
    sendMessage: sendAiMessage,
  } = useAiChat();
  const { identifyAnime, isLoading: isIdentifying } = useAnimeIdentification();
  const {
    getRecommendations,
    isLoading: isGettingRecommendations,
  } = useAnimeRecommendation();
  const [localMessages, setLocalMessages] = useState<Message[]>([]);
  const [currentMode, setCurrentMode] = useState<ChatMode>("chat");
  const lastContextRef = useRef<string | null>(null);
  const useContextOnNextChatRef = useRef(false);

  const messages = useMemo<Message[]>(() => {
    const chatMessages = aiMessages.map((message, index) => ({
      id: `${message.timestamp.getTime()}-${index}`,
      content: message.content,
      timestamp: message.timestamp,
      role: message.role,
      isStreaming:
        index === aiMessages.length - 1 &&
        message.role === "assistant" &&
        isAiLoading,
    }));

    return [...localMessages, ...chatMessages].sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
    );
  }, [aiMessages, isAiLoading, localMessages]);

  const isLoading =
    isAiLoading || isIdentifying || isGettingRecommendations;

  const sendMessage = async (
    message: string,
    files?: File[],
    mode?: ChatMode,
  ) => {
    if (!message.trim() && (!files || files.length === 0)) return;

    if (mode === "search" && (!files || files.length === 0)) return;

    try {
      if (mode) setCurrentMode(mode);

      if (mode === "search" && files?.length) {
        setLocalMessages((previous) => [
          ...previous,
          {
            id: Date.now().toString(),
            content: message || "What anime is this?",
            files,
            timestamp: new Date(),
            role: "user",
          },
        ]);

        const result = await identifyAnime(files[0]);

        if (result.success && result.result) {
          setLocalMessages((previous) => [
            ...previous,
            {
              id: `${Date.now()}-ai`,
              content: "",
              timestamp: new Date(),
              role: "assistant",
              animeData: result,
            },
          ]);

          const anime = result.result;
          lastContextRef.current = `The user just searched for an anime using an image. The identified anime is: "${anime.anime}" (AniList ID: ${result.id}). It has ${anime.episodes} episodes and belongs to genres: ${anime.genres.join(", ")}. Overview: ${anime.overview}`;
          useContextOnNextChatRef.current = true;
        } else {
          setLocalMessages((previous) => [
            ...previous,
            {
              id: `${Date.now()}-ai`,
              content:
                result.error ||
                "Sorry, I couldn't identify this anime. Please try a different image.",
              timestamp: new Date(),
              role: "assistant",
            },
          ]);
        }
        return;
      }

      if (mode === "recommendation") {
        setLocalMessages((previous) => [
          ...previous,
          {
            id: Date.now().toString(),
            content: message,
            timestamp: new Date(),
            role: "user",
          },
        ]);

        const result = await getRecommendations(message);

        if (
          result.success &&
          result.recommendation &&
          result.recommendation.length > 0
        ) {
          setLocalMessages((previous) => [
            ...previous,
            {
              id: `${Date.now()}-ai`,
              content: "",
              timestamp: new Date(),
              role: "assistant",
              recommendationData: result,
            },
          ]);

          const topRecommendations = [...result.recommendation]
            .sort((a, b) => (b.rating || 0) - (a.rating || 0))
            .slice(0, 5)
            .map(
              (recommendation) =>
                `"${recommendation.title.english || recommendation.title.romaji}" (Rating: ${recommendation.rating}/100, ${recommendation.episodes} episodes)`,
            )
            .join(", ");

          lastContextRef.current = `The user just asked for anime recommendations based on: "${message}". The top recommended anime are: ${topRecommendations}. These recommendations are sorted by rating score.`;
          useContextOnNextChatRef.current = true;
        } else {
          setLocalMessages((previous) => [
            ...previous,
            {
              id: `${Date.now()}-ai`,
              content:
                "Sorry, I couldn't find any recommendations. Please try a different anime title.",
              timestamp: new Date(),
              role: "assistant",
            },
          ]);
        }
        return;
      }

      if (mode === "chat") {
        let messageToSend = message;

        if (useContextOnNextChatRef.current && lastContextRef.current) {
          messageToSend = `[Context from previous interaction: ${lastContextRef.current}]\n\nUser's question: ${message}`;
          useContextOnNextChatRef.current = false;
        }

        await sendAiMessage(messageToSend);
      }
    } catch (error) {
      console.error("Error processing message:", error);
      setLocalMessages((previous) => [
        ...previous,
        {
          id: `${Date.now()}-error`,
          content: `❌ An error occurred: ${
            error instanceof Error ? error.message : "Unknown error"
          }. Please try again.`,
          timestamp: new Date(),
          role: "assistant",
        },
      ]);
    }
  };

  return { messages, currentMode, isLoading, sendMessage };
}
