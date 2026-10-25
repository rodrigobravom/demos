// Marca do Demos: uma fita cassete vista de frente, em âmbar, com os dois carretéis.
export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <rect x="1" y="5" width="22" height="14" rx="3" fill="var(--color-accent)" />
      <rect x="4.5" y="8.5" width="15" height="6" rx="3" fill="var(--color-ground)" />
      <circle cx="8" cy="11.5" r="1.6" fill="var(--color-accent)" />
      <circle cx="16" cy="11.5" r="1.6" fill="var(--color-accent)" />
    </svg>
  );
}

export function Wordmark({ size = 24 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight" style={{ fontSize: size * 0.75 }}>
      <Mark size={size} />
      Demos
    </span>
  );
}
