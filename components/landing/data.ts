export type Anime = {
  key: string;
  id: string;
  title: string;
  cover: string;
  banner: string;
  color: string;
  score: number;
  type: string;
  episodes: number;
  year: number;
  status: string;
  genres: string[];
};

export const ANIME = {
  frieren: {
    key: "frieren",
    id: "154587",
    title: "Frieren: Beyond Journey’s End",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx154587-qQTzQnEJJ3oB.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/154587-ivXNJ23SM1xB.jpg",
    color: "#bbf1a1",
    score: 90,
    type: "TV",
    episodes: 28,
    year: 2023,
    status: "Completed",
    genres: ["Adventure", "Drama", "Fantasy"],
  },
  apothecary: {
    key: "apothecary",
    id: "195516",
    title: "The Apothecary Diaries",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx195516-MJpUZlOberqH.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/195516-B5M0cPaQbQXI.jpg",
    color: "#e4a128",
    score: 85,
    type: "TV",
    episodes: 12,
    year: 2026,
    status: "Airing",
    genres: ["Drama", "Mystery"],
  },
  bluebox: {
    key: "bluebox",
    id: "189123",
    title: "Blue Box",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx189123-0secXELIhkIW.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/189123-aGJ7pIDUo2Xs.jpg",
    color: "#e4ae50",
    score: 82,
    type: "TV",
    episodes: 12,
    year: 2026,
    status: "Airing",
    genres: ["Romance", "Slice of Life", "Sports"],
  },
  violet: {
    key: "violet",
    id: "21827",
    title: "Violet Evergarden",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21827-ubzq619ZA2E9.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21827-ROucgYiiiSpR.jpg",
    color: "#3586e4",
    score: 85,
    type: "TV",
    episodes: 13,
    year: 2018,
    status: "Completed",
    genres: ["Drama", "Fantasy", "Slice of Life"],
  },
  silent: {
    key: "silent",
    id: "20954",
    title: "A Silent Voice",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20954-sYRfE5jQRtSB.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/20954-f30bHMXa5Qoe.jpg",
    color: "#5dbbe4",
    score: 88,
    type: "Movie",
    episodes: 1,
    year: 2016,
    status: "Completed",
    genres: ["Drama", "Romance", "Slice of Life"],
  },
  onepiece: {
    key: "onepiece",
    id: "21",
    title: "One Piece",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21-ELSYx3yMPcKM.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21-wf37VakJmZqs.jpg",
    color: "#e49335",
    score: 87,
    type: "TV",
    episodes: 1180,
    year: 1999,
    status: "Airing",
    genres: ["Action", "Adventure", "Comedy"],
  },
  blackclover: {
    key: "blackclover",
    id: "195604",
    title: "Black Clover",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx195604-tSZcfKbVqSEG.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/195604-lQpCzTziSA17.jpg",
    color: "#f1a143",
    score: 88,
    type: "TV",
    episodes: 9,
    year: 2026,
    status: "Airing",
    genres: ["Action", "Adventure", "Comedy"],
  },
  foolnight: {
    key: "foolnight",
    id: "213457",
    title: "Fool Night",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx213457-gN5p1GZjK3zi.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/213457-5Y8ybSHL7utP.jpg",
    color: "#93281a",
    score: 80,
    type: "ONA",
    episodes: 12,
    year: 2026,
    status: "Completed",
    genres: ["Drama", "Psychological", "Sci-Fi"],
  },
  yourname: {
    key: "yourname",
    id: "21519",
    title: "Your Name.",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21519-SUo3ZQuCbYhJ.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21519-1ayMXgNlmByb.jpg",
    color: "#0da1e4",
    score: 85,
    type: "Movie",
    episodes: 1,
    year: 2016,
    status: "Completed",
    genres: ["Drama", "Romance", "Supernatural"],
  },
  firefly: {
    key: "firefly",
    id: "205909",
    title: "Firefly Wedding",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx205909-DM0fAzNQulod.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/205909-hGeuFYrdhf9S.jpg",
    color: "#aebb35",
    score: 76,
    type: "TV",
    episodes: 12,
    year: 2026,
    status: "Airing",
    genres: ["Drama", "Romance"],
  },
  overgeared: {
    key: "overgeared",
    id: "212888",
    title: "Overgeared",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx212888-NhyvqPt5aIuJ.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/212888-ZsnNegBCKXQq.jpg",
    color: "#f19335",
    score: 78,
    type: "ONA",
    episodes: 12,
    year: 2026,
    status: "Airing",
    genres: ["Action", "Adventure", "Comedy"],
  },
  jjk: {
    key: "jjk",
    id: "113415",
    title: "Jujutsu Kaisen",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx113415-LHBAeoZDIsnF.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/113415-jQBSkxWAAk83.jpg",
    color: "#e45d5d",
    score: 84,
    type: "TV",
    episodes: 24,
    year: 2020,
    status: "Completed",
    genres: ["Action", "Drama", "Supernatural"],
  },
  demon: {
    key: "demon",
    id: "101922",
    title: "Demon Slayer",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101922-WBsBl0ClmgYL.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/101922-33MtJGsUSxga.jpg",
    color: "#f1c9ae",
    score: 82,
    type: "TV",
    episodes: 26,
    year: 2019,
    status: "Completed",
    genres: ["Action", "Adventure", "Drama"],
  },
  aot: {
    key: "aot",
    id: "16498",
    title: "Attack on Titan",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx16498-buvcRTBx4NSm.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/16498-8jpFCOcDmneX.jpg",
    color: "#f1a143",
    score: 85,
    type: "TV",
    episodes: 25,
    year: 2013,
    status: "Completed",
    genres: ["Action", "Drama", "Fantasy"],
  },
  hxh: {
    key: "hxh",
    id: "11061",
    title: "Hunter x Hunter",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx11061-y5gsT1hoHuHw.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/11061-8WkkTZ6duKpq.jpg",
    color: "#f1d65d",
    score: 89,
    type: "TV",
    episodes: 148,
    year: 2011,
    status: "Completed",
    genres: ["Action", "Adventure", "Fantasy"],
  },
  fmab: {
    key: "fmab",
    id: "5114",
    title: "Fullmetal Alchemist: Brotherhood",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx5114-nSWCgQlmOMtj.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/5114-q0V5URebphSG.jpg",
    color: "#e4c993",
    score: 90,
    type: "TV",
    episodes: 64,
    year: 2009,
    status: "Completed",
    genres: ["Action", "Adventure", "Drama"],
  },
  cowboy: {
    key: "cowboy",
    id: "1",
    title: "Cowboy Bebop",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1-GCsPm7waJ4kS.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/1-OquNCNB6srGe.jpg",
    color: "#d9a45b",
    score: 86,
    type: "TV",
    episodes: 26,
    year: 1998,
    status: "Completed",
    genres: ["Action", "Adventure", "Drama", "Sci-Fi"],
  },
  deathnote: {
    key: "deathnote",
    id: "1535",
    title: "Death Note",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1535-kUgkcrfOrkUM.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/1535.jpg",
    color: "#6b7a8f",
    score: 84,
    type: "TV",
    episodes: 37,
    year: 2006,
    status: "Completed",
    genres: ["Mystery", "Psychological", "Supernatural", "Thriller"],
  },
  geass: {
    key: "geass",
    id: "1575",
    title: "Code Geass",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1575-hsmWM2ydNm1m.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/1575.jpg",
    color: "#9a6bb5",
    score: 85,
    type: "TV",
    episodes: 25,
    year: 2006,
    status: "Completed",
    genres: ["Action", "Drama", "Sci-Fi"],
  },
  steins: {
    key: "steins",
    id: "9253",
    title: "Steins;Gate",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx9253-tIUXF2gfU8Sg.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/n9253-JIhmKgBKsWUN.jpg",
    color: "#b8c7c9",
    score: 89,
    type: "TV",
    episodes: 24,
    year: 2011,
    status: "Completed",
    genres: ["Drama", "Sci-Fi", "Thriller"],
  },
  haikyu: {
    key: "haikyu",
    id: "20464",
    title: "Haikyu!!",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20464-ooZUyBe4ptp9.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/20464-PpYjO9cPN1gs.jpg",
    color: "#e58c4a",
    score: 83,
    type: "TV",
    episodes: 25,
    year: 2014,
    status: "Completed",
    genres: ["Comedy", "Drama", "Sports"],
  },
  yourlie: {
    key: "yourlie",
    id: "20665",
    title: "Your Lie in April",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20665-TLgkL8T8IRFd.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/20665-j4kSsfhfkM24.jpg",
    color: "#e6b6c2",
    score: 84,
    type: "TV",
    episodes: 22,
    year: 2014,
    status: "Completed",
    genres: ["Drama", "Music", "Romance"],
  },
  onepunch: {
    key: "onepunch",
    id: "21087",
    title: "One-Punch Man",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21087-B5DHjqZ3kW4b.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21087-sHb9zUZFsHe1.jpg",
    color: "#e0b23e",
    score: 82,
    type: "TV",
    episodes: 12,
    year: 2015,
    status: "Completed",
    genres: ["Action", "Comedy", "Sci-Fi"],
  },
  mha: {
    key: "mha",
    id: "21459",
    title: "My Hero Academia",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21459-nYh85uj2Fuwr.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21459-yeVkolGKdGUV.jpg",
    color: "#5f9e6e",
    score: 76,
    type: "TV",
    episodes: 13,
    year: 2016,
    status: "Completed",
    genres: ["Action", "Adventure", "Comedy"],
  },
  mob: {
    key: "mob",
    id: "21507",
    title: "Mob Psycho 100",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx21507-6YUSbh2m0N1p.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/21507-Qx8bGsLXUgLo.jpg",
    color: "#9b8ac4",
    score: 84,
    type: "TV",
    episodes: 12,
    year: 2016,
    status: "Completed",
    genres: ["Action", "Comedy", "Supernatural"],
  },
  abyss: {
    key: "abyss",
    id: "97986",
    title: "Made in Abyss",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx97986-TQ7dCgbS3y5s.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/97986-C55UnbJKB7ZF.jpg",
    color: "#d4a35f",
    score: 84,
    type: "TV",
    episodes: 13,
    year: 2017,
    status: "Completed",
    genres: ["Adventure", "Drama", "Fantasy", "Mystery"],
  },
  cyberpunk: {
    key: "cyberpunk",
    id: "120377",
    title: "Cyberpunk: Edgerunners",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx120377-ayZPoxiWt4Li.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/120377-c15oLS8CA31s.jpg",
    color: "#f0d43a",
    score: 85,
    type: "ONA",
    episodes: 10,
    year: 2022,
    status: "Completed",
    genres: ["Action", "Drama", "Sci-Fi"],
  },
  chainsaw: {
    key: "chainsaw",
    id: "127230",
    title: "Chainsaw Man",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx127230-DdP4vAdssLoz.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/127230-o8IRwCGVr9KW.jpg",
    color: "#d95f4b",
    score: 83,
    type: "TV",
    episodes: 12,
    year: 2022,
    status: "Completed",
    genres: ["Action", "Drama", "Horror", "Supernatural"],
  },
  bocchi: {
    key: "bocchi",
    id: "130003",
    title: "Bocchi the Rock!",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx130003-HTDmeL4RGeJ4.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/130003-5F90a7BtsPQN.jpg",
    color: "#e88aa9",
    score: 87,
    type: "TV",
    episodes: 12,
    year: 2022,
    status: "Completed",
    genres: ["Comedy", "Music", "Slice of Life"],
  },
  spy: {
    key: "spy",
    id: "140960",
    title: "Spy x Family",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx140960-Kb6R5nYQfjmP.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/140960-Z7xSvkRxHKfj.jpg",
    color: "#7fb39b",
    score: 83,
    type: "TV",
    episodes: 12,
    year: 2022,
    status: "Completed",
    genres: ["Action", "Comedy", "Slice of Life"],
  },
  oshi: {
    key: "oshi",
    id: "150672",
    title: "Oshi no Ko",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx150672-WqmmwZ4nMzAy.png",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/150672-ISwoA0eS722H.jpg",
    color: "#d78bb2",
    score: 84,
    type: "TV",
    episodes: 11,
    year: 2023,
    status: "Completed",
    genres: ["Drama", "Mystery", "Psychological"],
  },
  dandadan: {
    key: "dandadan",
    id: "171018",
    title: "Dan Da Dan",
    cover:
      "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx171018-60q1B6GK2Ghb.jpg",
    banner:
      "https://s4.anilist.co/file/anilistcdn/media/anime/banner/171018-SpwPNAduszXl.jpg",
    color: "#7e9bd6",
    score: 83,
    type: "TV",
    episodes: 12,
    year: 2024,
    status: "Completed",
    genres: ["Action", "Comedy", "Romance", "Supernatural"],
  },
} satisfies Record<string, Anime>;

export type AnimeKey = keyof typeof ANIME;

export const LIBRARY: Anime[] = Object.values(ANIME);

export const TRENDING: Anime[] = [
  ANIME.frieren,
  ANIME.bluebox,
  ANIME.violet,
  ANIME.silent,
  ANIME.firefly,
];

export const TOP_AIRING: { anime: Anime; trend: number }[] = [
  { anime: ANIME.onepiece, trend: 2 },
  { anime: ANIME.blackclover, trend: -1 },
  { anime: ANIME.foolnight, trend: 4 },
  { anime: ANIME.yourname, trend: 0 },
];

export const SEASONAL: { anime: Anime; trend: number }[] = [
  { anime: ANIME.apothecary, trend: 3 },
  { anime: ANIME.blackclover, trend: 1 },
  { anime: ANIME.bluebox, trend: -2 },
  { anime: ANIME.firefly, trend: 5 },
];

export type Episode = {
  number: number;
  title: string;
  duration: string;
};

export const FRIEREN_EPISODES: Episode[] = [
  { number: 1, title: "The Journey’s End", duration: "24:00" },
  { number: 2, title: "It Didn’t Have to Be Magic…", duration: "24:00" },
  { number: 3, title: "Killing Magic", duration: "24:00" },
  { number: 4, title: "The Land Where Souls Rest", duration: "24:00" },
  { number: 5, title: "Phantoms of the Dead", duration: "24:00" },
  { number: 6, title: "The Hero of the Village", duration: "24:00" },
  { number: 7, title: "Like a Fairy Tale", duration: "24:00" },
  { number: 8, title: "Frieren the Slayer", duration: "24:00" },
];

export const AI_QUESTION =
  "Something quiet, with magic and a little melancholy.";

export const AI_ANSWER =
  "Then you want Frieren: Beyond Journey’s End. An elf, a long road, and the quiet grief of outliving the people you love. It moves slowly on purpose.";

export const AI_RECOMMENDATIONS: { anime: Anime; match: number; why: string }[] = [
  { anime: ANIME.frieren, match: 98, why: "Quiet fantasy, long memory" },
  { anime: ANIME.violet, match: 94, why: "Gentle, aching, beautifully drawn" },
  { anime: ANIME.silent, match: 91, why: "A soft story about being seen" },
];

export const SHELF_A: Anime[] = [
  ANIME.frieren,
  ANIME.apothecary,
  ANIME.bluebox,
  ANIME.violet,
  ANIME.silent,
  ANIME.onepiece,
  ANIME.blackclover,
  ANIME.foolnight,
  ANIME.yourname,
  ANIME.firefly,
  ANIME.overgeared,
  ANIME.jjk,
  ANIME.demon,
  ANIME.aot,
  ANIME.hxh,
  ANIME.fmab,
];

export const SHELF_B: Anime[] = [
  ANIME.cowboy,
  ANIME.deathnote,
  ANIME.geass,
  ANIME.steins,
  ANIME.haikyu,
  ANIME.yourlie,
  ANIME.onepunch,
  ANIME.mha,
  ANIME.mob,
  ANIME.abyss,
  ANIME.cyberpunk,
  ANIME.chainsaw,
  ANIME.bocchi,
  ANIME.spy,
  ANIME.oshi,
  ANIME.dandadan,
];
