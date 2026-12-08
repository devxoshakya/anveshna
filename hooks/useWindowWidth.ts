import { useEffect, useState } from "react";

/**
 * Tracks the viewport width. The fallback is used during SSR and hydration.
 */
export function useWindowWidth(fallback = 1200) {
  const [width, setWidth] = useState(() =>
    typeof window === "undefined" ? fallback : window.innerWidth,
  );

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return width;
}
