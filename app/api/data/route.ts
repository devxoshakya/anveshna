import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function allowedOrigins() {
  const origins = new Set<string>();

  for (const value of [
    process.env.NEXT_PUBLIC_ANVESHNA_API_URL,
    process.env.NEXT_PUBLIC_BACKEND_URL,
    process.env.NEXT_PUBLIC_SKIP_TIMES,
    process.env.NEXT_PUBLIC_PAHE_API_URL,
  ]) {
    if (!value) continue;

    try {
      origins.add(new URL(value).origin);
    } catch {
      // Ignore malformed values; the request will be rejected.
    }
  }

  return origins;
}

export async function GET(request: NextRequest) {
  const target = request.nextUrl.searchParams.get("url");
  if (!target) {
    return NextResponse.json({ message: "Missing url" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return NextResponse.json({ message: "Invalid url" }, { status: 400 });
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return NextResponse.json({ message: "Invalid protocol" }, { status: 400 });
  }

  if (!allowedOrigins().has(parsed.origin)) {
    return NextResponse.json({ message: "URL not allowed" }, { status: 403 });
  }

  // Server-only. Never fall back to a NEXT_PUBLIC_ key: those are inlined into the browser bundle.
  const apiKey = process.env.API_KEY;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (apiKey) headers["X-API-Key"] = apiKey;

  try {
    const upstream = await fetch(parsed.toString(), {
      headers,
      next: { revalidate: 60 },
    });
    const body = await upstream.text();

    return new NextResponse(body, {
      status: upstream.status,
      headers: {
        "content-type":
          upstream.headers.get("content-type") || "application/json",
        "cache-control": "private, max-age=60",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Upstream request failed" },
      { status: 502 },
    );
  }
}
