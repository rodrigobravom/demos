import { ImageResponse } from "next/og";

export const alt = "Demos — suas demos num só lugar";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Imagem padrão da prévia de links (WhatsApp, redes sociais).
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 24,
          background: "#0b0b0f",
          color: "#f2f2f5",
        }}
      >
        <div
          style={{
            width: 160,
            height: 160,
            borderRadius: 40,
            background: "#8b5cf6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 110,
            fontWeight: 700,
            color: "#ffffff",
          }}
        >
          D
        </div>
        <div style={{ fontSize: 72, fontWeight: 700 }}>Demos</div>
        <div style={{ fontSize: 36, color: "#9a9aa8" }}>Ouça e compartilhe demos de música</div>
      </div>
    ),
    size,
  );
}
