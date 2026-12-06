import type { Metadata } from "next";

const title = "Home";
const description =
  "Anveshna anime streaming home for trending titles, HLS anime chat, and AI recommendation of anime.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/home" },
  openGraph: { title, description, url: "/home", type: "website" },
};

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
