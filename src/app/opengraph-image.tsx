import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getT } from "@/lib/i18n/server";

// O texto alternativo é um só (o arquivo o exporta fixo); a frase da imagem segue a língua do pedido.
export const alt = "MyDemos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const unbounded = await readFile(join(process.cwd(), "src/assets/fonts/Unbounded-ExtraBold.woff"));
const onest = await readFile(join(process.cwd(), "src/assets/fonts/Onest-Medium.woff"));

// Prévia de links (WhatsApp, redes sociais): o gravador à direita, cortado pela borda, e o nome à esquerda.
export default async function Image() {
  const { common } = await getT();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#141414", color: "#e9e5dd", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, padding: "0 72px", width: 720 }}>
          <div style={{ fontFamily: "Unbounded", fontSize: 92, letterSpacing: -3, lineHeight: 1 }}>MYDEMOS</div>
          <div style={{ fontFamily: "Onest", fontSize: 38, lineHeight: 1.3, color: "#e9e5dd" }}>
            {common.meta.image}
          </div>
        </div>
        <svg
          width="460"
          height="690"
          viewBox="0 0 600 900"
          style={{ position: "absolute", right: -40, top: 60, transform: "rotate(-7deg)" }}
        >
          <rect width="600" height="900" rx="44" fill="#d9d4cb" />
          <rect x="16" y="16" width="568" height="868" rx="32" fill="#e3dfd7" />
          <rect x="56" y="64" width="488" height="250" rx="14" fill="#141414" />
          <rect x="84" y="214" width="432" height="8" rx="4" fill="#2a2a2a" />
          <rect x="84" y="214" width="182" height="8" rx="4" fill="#f2b33d" />
          <rect x="84" y="140" width="300" height="34" rx="6" fill="#e9e5dd" />
          <rect x="84" y="96" width="140" height="18" rx="4" fill="#8f8a82" />
          <rect x="56" y="350" width="488" height="190" rx="14" fill="#1c1c1c" />
          <circle cx="190" cy="445" r="58" fill="none" stroke="#5a564f" strokeWidth="10" />
          <circle cx="410" cy="445" r="58" fill="none" stroke="#5a564f" strokeWidth="10" />
          <circle cx="190" cy="445" r="22" fill="#d9d4cb" />
          <circle cx="410" cy="445" r="22" fill="#d9d4cb" />
          <circle cx="430" cy="642" r="70" fill="#141414" />
          <circle cx="110" cy="790" r="38" fill="#141414" />
          <circle cx="110" cy="790" r="13" fill="#e5484d" />
          <circle cx="230" cy="790" r="38" fill="#141414" />
          <circle cx="350" cy="790" r="38" fill="#141414" />
          <circle cx="470" cy="790" r="38" fill="#141414" />
        </svg>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Unbounded", data: unbounded, weight: 800, style: "normal" },
        { name: "Onest", data: onest, weight: 500, style: "normal" },
      ],
    },
  );
}
