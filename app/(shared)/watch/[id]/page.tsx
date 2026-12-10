import { redirect } from "next/navigation";
import { WatchPageClient } from "./watch-client";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function WatchPage({ params, searchParams }: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  // Set the episode in the URL before rendering so it is never missing while
  // the client hydrates (or before playback starts).
  if (!query.ep) {
    redirect(`/watch/${id}?ep=1`);
  }

  return <WatchPageClient animeId={id} />;
}
