// Ícone do app (quadrado roxo com "D"), desenhado pelo ImageResponse.
export function AppIcon({ size }: { size: number }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#8b5cf6",
        color: "#ffffff",
        fontSize: Math.round(size * 0.62),
        fontWeight: 700,
      }}
    >
      D
    </div>
  );
}
