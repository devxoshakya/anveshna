const anveshnaApiUrl = process.env.NEXT_PUBLIC_ANVESHNA_API_URL;

if (!anveshnaApiUrl) {
  throw new Error(
    "Missing NEXT_PUBLIC_ANVESHNA_API_URL. Add it to .env.local and your deployment environment.",
  );
}

export const env = {
  anveshnaApiUrl: anveshnaApiUrl.replace(/\/$/, ""),
};
