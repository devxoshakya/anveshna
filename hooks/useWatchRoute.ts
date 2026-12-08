import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export function useWatchRoute(params: Promise<{ id: string }>) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [animeId, setAnimeId] = useState("");
  const [routeError, setRouteError] = useState<string | null>(null);

  useEffect(() => {
    async function resolveParams() {
      try {
        const resolvedParams = await params;
        setAnimeId(resolvedParams.id);

        if (!searchParams.get("ep")) {
          const currentParams = new URLSearchParams(searchParams.toString());
          currentParams.set("ep", "1");
          router.replace(
            `/watch/${resolvedParams.id}?${currentParams.toString()}`,
            { scroll: false },
          );
        }
      } catch {
        setRouteError("Failed to load page parameters.");
      }
    }

    resolveParams();
  }, [params, searchParams, router]);

  return { animeId, routeError };
}
