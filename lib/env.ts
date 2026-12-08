export function requireAnveshnaApiUrl(
  value = process.env.NEXT_PUBLIC_ANVESHNA_API_URL,
) {
  if (!value) {
    throw new Error(
      "Missing NEXT_PUBLIC_ANVESHNA_API_URL. Add it to .env.local and your deployment environment.",
    );
  }

  return value.replace(/\/$/, "");
}

export const env = {
  anveshnaApiUrl: requireAnveshnaApiUrl(),
};
