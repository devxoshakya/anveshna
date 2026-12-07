import type {
    AnimeIdentificationResult,
    AnimeRecommendationResult,
} from "@/hooks/useAi";

export type ChatMode = "search" | "recommendation" | "chat";

export interface Message {
  id: string;
  content: string;
  files?: File[];
  timestamp: Date;
  role: "user" | "assistant";
  animeData?: AnimeIdentificationResult;
  recommendationData?: AnimeRecommendationResult;
  isStreaming?: boolean;
}
