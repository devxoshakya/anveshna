import type { Metadata } from "next";

const title = "Search Anime";
const description =
  "Search anime on Anveshna with advanced filters, trending results, and fast discovery.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/search" },
  openGraph: { title, description, url: "/search", type: "website" },
};

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
