import { expect, test } from "vitest";
import { formatBytes, formatDuration } from "@/lib/format";

test("formatBytes em pt-BR", () => {
  expect(formatBytes(2147483648)).toBe("2 GB");
  expect(formatBytes(1288490188)).toBe("1,2 GB");
  expect(formatBytes(367001600)).toBe("350 MB");
});
test("formatDuration", () => {
  expect(formatDuration(187)).toBe("3:07");
  expect(formatDuration(3725)).toBe("1:02:05");
});
