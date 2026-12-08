import { expect, test } from "bun:test";
import { requireAnveshnaApiUrl } from "@/lib/env";

test("requires and normalizes the Anveshna API URL", () => {
  expect(() => requireAnveshnaApiUrl("")).toThrow(
    "Missing NEXT_PUBLIC_ANVESHNA_API_URL",
  );
  expect(requireAnveshnaApiUrl("http://localhost:3000/")).toBe(
    "http://localhost:3000",
  );
});
