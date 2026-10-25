"use client";

import { useCallback, useEffect, useState } from "react";
import { api, LIBRARY_CHANGED } from "@/lib/client/api";
import { formatBytes } from "@/lib/format";
import type { MeDTO } from "@/lib/types";

export function StorageBar() {
  const [me, setMe] = useState<MeDTO | null>(null);

  const load = useCallback(() => {
    api<MeDTO>("/api/me").then(setMe, () => {});
  }, []);

  useEffect(() => {
    load();
    window.addEventListener(LIBRARY_CHANGED, load);
    return () => window.removeEventListener(LIBRARY_CHANGED, load);
  }, [load]);

  if (!me) return <div className="h-9" />;
  const pct = Math.min(100, (me.storageUsedBytes / me.storageLimitBytes) * 100);
  return (
    <div className="flex flex-col gap-1">
      <div
        className="h-1.5 overflow-hidden rounded-full bg-surface-2"
        role="progressbar"
        aria-label="Espaço usado"
        aria-valuenow={Math.round(pct)}
      >
        <div className={`h-full ${pct >= 90 ? "bg-danger" : "bg-accent"}`} style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-muted">
        {formatBytes(me.storageUsedBytes)} de {formatBytes(me.storageLimitBytes)}
      </p>
    </div>
  );
}
