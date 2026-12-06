import type { Metadata } from "next";

const title = "HLS Anime Chat";
const description =
  "Chat about anime with Anveshna's AI anime chat, recommendation flow, and HLS-assisted streaming experience.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/chat" },
  openGraph: { title, description, url: "/chat", type: "website" },
};

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
