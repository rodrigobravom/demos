"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale, useT } from "@/components/i18n/LocaleProvider";
import { buttonStyles } from "@/components/ui/buttonStyles";
import { fill } from "@/lib/i18n/fill";
import { ToastProvider } from "@/components/ui/Toast";
import { useUploader } from "@/components/upload/useUploader";
import { api, ApiError } from "@/lib/client/api";
import { clearSharedFiles, readSharedFiles, replaceSharedFiles } from "@/lib/client/shared-files";
import { formatBytes } from "@/lib/format";

function SharedFilesUpload() {
  const router = useRouter();
  const locale = useLocale();
  const { received } = useT().app;
  const uploader = useUploader({ notify: false });
  const [files, setFiles] = useState<File[] | null>(null);
  const [errors, setErrors] = useState<Map<File, string>>(new Map());
  const [busy, setBusy] = useState(false);
  const sendingPct = Object.values(uploader.progress)[0];

  // Sem sessão, entra primeiro; os arquivos continuam guardados no aparelho.
  useEffect(() => {
    api("/api/me").then(
      () => readSharedFiles().then(setFiles, () => setFiles([])),
      (e) => {
        if (e instanceof ApiError && e.status === 401) router.replace("/entrar?next=/enviar");
        else setFiles([]);
      },
    );
  }, [router]);

  // Só sai da tela se tudo foi enviado; o que falhou continua guardado, com o motivo.
  async function send() {
    if (!files) return;
    setBusy(true);
    const results = await uploader.upload(files);
    const failed = results.filter((r) => !r.ok);
    if (failed.length === 0) {
      await clearSharedFiles();
      router.push("/biblioteca");
      return;
    }
    await replaceSharedFiles(failed.map((r) => r.file));
    setFiles(failed.map((r) => r.file));
    setErrors(new Map(failed.map((r) => [r.file, r.ok ? "" : r.error])));
    setBusy(false);
  }

  if (files === null) return <p className="text-muted">{received.loading}</p>;
  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p>{received.none}</p>
        <Link href="/biblioteca" className={buttonStyles.secondary + " flex items-center"}>
          {received.goLibrary}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {errors.size > 0 && (
        <p className="rounded-[var(--radius-card)] bg-negative-bg px-4 py-3 text-sm text-text">
          {received.notSent}
        </p>
      )}
      <ul className="overflow-hidden rounded-[var(--radius-card)] bg-surface">
        {files.map((file, i) => (
          <li key={i} className="flex flex-col gap-1 border-b border-rule px-4 py-3 last:border-b-0">
            <div className="flex items-center justify-between gap-3">
              <span className="truncate">{file.name}</span>
              <span className="num shrink-0 text-sm text-muted">{formatBytes(file.size, locale)}</span>
            </div>
            {errors.get(file) && <p className="text-sm text-negative">{errors.get(file)}</p>}
          </li>
        ))}
      </ul>
      <button type="button" disabled={busy} onClick={send} className={buttonStyles.primary}>
        {busy
          ? sendingPct !== undefined
            ? fill(received.sendingPct, { pct: sendingPct })
            : received.sending
          : errors.size > 0
            ? received.retry
            : received.send}
      </button>
      {errors.size > 0 && (
        <Link href="/biblioteca" className="min-h-11 py-3 text-center text-sm text-muted">
          {received.goLibrary}
        </Link>
      )}
    </div>
  );
}

export default function EnviarPage() {
  const { received } = useT().app;
  return (
    <ToastProvider>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-10">
        <h1 className="font-display text-[22px] leading-tight tracking-[-0.03em] uppercase md:text-[28px]">
          {received.title}
        </h1>
        <SharedFilesUpload />
      </main>
    </ToastProvider>
  );
}
