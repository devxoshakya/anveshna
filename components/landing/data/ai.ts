import { ANIME, type Anime } from "./anime";

export const AI_QUESTION =
  "Something quiet, with magic and a little melancholy.";

export const AI_ANSWER =
  "Then you want Frieren: Beyond Journey’s End. An elf, a long road, and the quiet grief of outliving the people you love. It moves slowly on purpose.";

export const AI_RECOMMENDATIONS: {
  anime: Anime;
  match: number;
  why: string;
}[] = [
  { anime: ANIME.frieren, match: 98, why: "Quiet fantasy, long memory" },
  { anime: ANIME.violet, match: 94, why: "Gentle, aching, beautifully drawn" },
  { anime: ANIME.silent, match: 91, why: "A soft story about being seen" },
];
