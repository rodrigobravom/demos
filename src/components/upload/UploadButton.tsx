"use client";

import { useRef } from "react";
import { useT } from "../i18n/LocaleProvider";
import { buttonStyles } from "../ui/buttonStyles";

export const AUDIO_ACCEPT = ".mp3,.wav,.m4a,.aac,.flac,.aif,.aiff,.ogg,.opus,audio/*";

type UploadButtonProps = { onFiles: (files: File[]) => void; variant?: "primary" | "secondary" };

export function UploadButton({ onFiles, variant = "primary" }: UploadButtonProps) {
  const input = useRef<HTMLInputElement>(null);
  const { upload } = useT().app;
  return (
    <>
      <button type="button" onClick={() => input.current?.click()} className={buttonStyles[variant]}>
        {upload.button}
      </button>
      <input
        ref={input}
        type="file"
        multiple
        accept={AUDIO_ACCEPT}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </>
  );
}
