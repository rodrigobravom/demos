import { expect, test } from "vitest";
import { formatBytes, formatDuration } from "@/lib/format";

test("formatBytes em pt-BR", () => {
  expect(formatBytes(2147483648, "pt")).toBe("2 GB");
  expect(formatBytes(1288490188, "pt")).toBe("1,2 GB");
  expect(formatBytes(367001600, "pt")).toBe("350 MB");
});
test("formatBytes em inglês usa ponto decimal", () => {
  expect(formatBytes(1.5 * 1024 ** 3, "en")).toBe("1.5 GB");
  expect(formatBytes(1288490188, "en")).toBe("1.2 GB");
});
test("formatDuration", () => {
  expect(formatDuration(187)).toBe("3:07");
  expect(formatDuration(3725)).toBe("1:02:05");
});
