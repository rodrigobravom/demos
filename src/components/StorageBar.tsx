"use client";

import { useCallback, useEffect, useState } from "react";
import { api, LIBRARY_CHANGED } from "@/lib/client/api";
import { formatBytes } from "@/lib/format";
import { fill } from "@/lib/i18n/fill";
import { useLocale, useT } from "./i18n/LocaleProvider";
import type { MeDTO } from "@/lib/types";

// Espaço usado: barra na proporção real, com as duas pontas escritas.
export function StorageBar() {
  const locale = useLocale();
  const { storage } = useT().app;
  const [me, setMe] = useState<MeDTO | null>(null);

  const load = useCallback(() => {
    api<MeDTO>("/api/me").then(setMe, () => {});
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(LIBRARY_CHANGED, load);
    return () => window.removeEventListener(LIBRARY_CHANGED, load);
  }, [load]);

  if (!me) return <div className="h-8" />;
  const ratio = Math.min(1, me.storageUsedBytes / me.storageLimitBytes);
  return (
    <div className="flex flex-col gap-2">
      <div
        className="h-1.5 overflow-hidden rounded-full bg-raised"
        role="progressbar"
        aria-label={storage.label}
        aria-valuenow={Math.round(ratio * 100)}
      >
        <div className={`h-full ${ratio >= 0.9 ? "bg-negative" : "bg-accent"}`} style={{ width: `${ratio * 100}%` }} />
      </div>
      <p className="num text-xs text-muted">
        {fill(storage.usage, {
          used: formatBytes(me.storageUsedBytes, locale),
          limit: formatBytes(me.storageLimitBytes, locale),
        })}
      </p>
    </div>
  );
}
