import type { Metadata } from "next";

const title = "Watch History";
const description =
  "Review your anime watch history and continue from where you left off on Anveshna.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/history" },
  openGraph: { title, description, url: "/history", type: "website" },
};

export default function HistoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
