// Símbolo do MyDemos: o gravador visto de frente, simplificado (tela com a barra âmbar e dois carretéis).
// Cores em hex, sem variáveis de CSS, para servir também ao ImageResponse dos ícones e da imagem de link.
export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 88 88" aria-hidden className="shrink-0">
      <rect width="88" height="88" rx="22" fill="#d9d4cb" />
      <rect x="14" y="14" width="60" height="26" rx="6" fill="#141414" />
      <rect x="20" y="25" width="26" height="4" rx="2" fill="#f2b33d" />
      <circle cx="31" cy="58" r="11" fill="none" stroke="#141414" strokeWidth={size < 40 ? 6 : 5} />
      <circle cx="57" cy="58" r="11" fill="none" stroke="#141414" strokeWidth={size < 40 ? 6 : 5} />
      {size >= 40 && <circle cx="65" cy="23" r="3.5" fill="#e5484d" />}
    </svg>
  );
}

export function Wordmark({ size = 24 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-display tracking-[-0.03em] uppercase" style={{ fontSize: size * 0.72 }}>
      <Mark size={size} />
      MyDemos
    </span>
  );
}
