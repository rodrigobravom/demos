import { ImageResponse } from "next/og";
import { AppIcon } from "@/components/AppIcon";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Ícone usado pelo iPhone ao adicionar à tela inicial.
export default function AppleIcon() {
  return new ImageResponse(<AppIcon size={180} />, size);
}
