"use client";

import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/client/api";
import type { ShareLinkDTO } from "@/lib/types";
import { Modal } from "../ui/Modal";
import { buttonStyles } from "../ui/buttonStyles";
import { fill } from "@/lib/i18n/fill";
import { useT } from "../i18n/LocaleProvider";
import { useToast } from "../ui/Toast";

export type ShareTarget = { trackId: string } | { projectId: string };

type ShareDialogProps = { target: ShareTarget; title: string; onClose: () => void };

function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3">
      <span>{label}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="switch"
      />
    </label>
  );
}

export function ShareDialog({ target, title, onClose }: ShareDialogProps) {
  const toast = useToast();
  const t = useT();
  const text = t.app.share;
  const [link, setLink] = useState<ShareLinkDTO | null>(null);
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  // Cria o link na primeira vez; depois disso devolve sempre o mesmo.
  useEffect(() => {
    api<{ link: ShareLinkDTO }>("/api/share-links", { method: "POST", json: target }).then(
      (r) => setLink(r.link),
      (e) => toast(errorMessage(e, t)),
    );
  }, [target, toast, t]);

  // A chave muda na hora; se o servidor recusar, volta ao estado anterior.
  async function update(changes: { isActive?: boolean; allowDownload?: boolean }) {
    if (!link) return;
    const previous = link;
    setLink({ ...link, ...changes });
    try {
      const r = await api<{ link: ShareLinkDTO }>(`/api/share-links/${link.id}`, { method: "PATCH", json: changes });
      setLink(r.link);
    } catch (e) {
      setLink(previous);
      toast(errorMessage(e, t));
    }
  }

  async function copy() {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
    } catch {
      toast(text.copyFailed);
    }
  }

  return (
    <Modal open title={fill(text.title, { title })} onClose={onClose}>
      {!link ? (
        <p className="text-muted">{text.loading}</p>
      ) : (
        <div className="flex flex-col gap-4">
          <input
            readOnly
            aria-label={text.link}
            value={link.url}
            onFocus={(e) => e.target.select()}
            className={`${buttonStyles.input} ${link.isActive ? "" : "text-faint line-through"}`}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={buttonStyles.primary} onClick={copy}>
              {text.copy}
            </button>
            {canShare && (
              <button
                type="button"
                className={buttonStyles.secondary}
                onClick={() => navigator.share({ title, url: link.url }).catch(() => {})}
              >
                {text.system}
              </button>
            )}
          </div>
          {copied && <p className="text-sm text-positive">{text.copied}</p>}
          <div className="flex flex-col border-t border-rule pt-2">
            <Switch
              label={text.allowDownload}
              checked={link.allowDownload}
              onChange={(v) => update({ allowDownload: v })}
            />
            <Switch label={text.active} checked={link.isActive} onChange={(v) => update({ isActive: v })} />
          </div>
          <p className="text-xs text-faint">
            {text.noAccount} {link.allowDownload ? text.canDownload : text.noDownload}
          </p>
        </div>
      )}
    </Modal>
  );
}
