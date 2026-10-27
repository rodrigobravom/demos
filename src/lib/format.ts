import { htmlLang, type Locale } from "./i18n/locale";

const UNITS = ["B", "KB", "MB", "GB", "TB"];

// O separador decimal segue a língua: 1,5 GB em português, 1.5 GB em inglês.
export function formatBytes(n: number, locale: Locale): string {
  const number = new Intl.NumberFormat(htmlLang(locale), { maximumFractionDigits: 1 });
  let value = n;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${number.format(value)} ${UNITS[unit]}`;
}

export function formatDuration(sec: number): string {
  const total = Math.max(0, Math.round(sec));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}
