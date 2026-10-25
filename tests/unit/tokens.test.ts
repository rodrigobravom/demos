import { expect, test } from "vitest";
import { generateShareToken } from "@/lib/tokens";

test("token tem 22 caracteres url-safe", () => {
  expect(generateShareToken()).toMatch(/^[A-Za-z0-9_-]{22}$/);
});
test("1000 tokens são todos diferentes", () => {
  expect(new Set(Array.from({ length: 1000 }, generateShareToken)).size).toBe(1000);
});
