// Ícone do app (PWA e iPhone): o símbolo do gravador cor de massa sobre grafite, desenhado pelo ImageResponse.
// O símbolo ocupa 72% do quadrado para caber na área segura dos ícones "maskable".
export function AppIcon({ size }: { size: number }) {
  const s = Math.round(size * 0.72);
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#141414" }}>
      <svg width={s} height={s} viewBox="0 0 88 88">
        <rect width="88" height="88" rx="22" fill="#d9d4cb" />
        <rect x="14" y="14" width="60" height="26" rx="6" fill="#141414" />
        <rect x="20" y="25" width="26" height="4" rx="2" fill="#f2b33d" />
        <circle cx="31" cy="58" r="11" fill="none" stroke="#141414" strokeWidth="5" />
        <circle cx="57" cy="58" r="11" fill="none" stroke="#141414" strokeWidth="5" />
        <circle cx="65" cy="23" r="3.5" fill="#e5484d" />
      </svg>
    </div>
  );
}
