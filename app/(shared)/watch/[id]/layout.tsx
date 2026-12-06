import type { Metadata } from "next";

const baseUrl = (process.env.NEXT_PUBLIC_ANVESHNA_API_URL || "").replace(
  /\/$/,
  "",
);

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  let title = `Watch Anime ${id}`;
  let description =
    "Watch anime on Anveshna with episode playback, related titles, and AI-powered discovery.";
  let image: string | undefined;

  if (baseUrl) {
    try {
      const response = await fetch(`${baseUrl}/api/anime/${id}`, {
        next: { revalidate: 3600 },
      });

      if (response.ok) {
        const anime = (await response.json())?.data;
        const animeTitle =
          anime?.title?.english ||
          anime?.title?.romaji ||
          anime?.title?.userPreferred ||
          id;
        const rawDescription =
          anime?.description ||
          `Watch ${animeTitle} on Anveshna with related anime discovery and episode playback.`;

        title = `${animeTitle} Watch Page`;
        description = truncate(
          rawDescription.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
          160,
        );
        image = anime?.image || anime?.cover;
      }
    } catch {
      // Keep the generic metadata when the backend is unavailable.
    }
  }

  return {
    title,
    description,
    alternates: { canonical: `/watch/${id}` },
    openGraph: {
      title,
      description,
      url: `/watch/${id}`,
      type: "website",
      images: image ? [{ url: image, alt: title }] : undefined,
    },
  };
}

export default function WatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
