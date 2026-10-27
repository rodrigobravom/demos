import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import { RegisterSW } from "@/components/RegisterSW";
import "./globals.css";

// Fontes variáveis: Unbounded nos títulos (usada a 800) e Onest no texto (400 e 500).
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "MyDemos",
  description: "Guarde suas demos, organize em álbuns, ouça no celular e mande um link para quem precisa ouvir.",
  appleWebApp: { capable: true, title: "MyDemos", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#141414",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // O script do <head> marca html.js antes da primeira pintura: só com ele as cenas da página inicial ficam
    // altas e grudadas (sem script, cada cena é uma seção comum). suppressHydrationWarning aceita essa classe.
    <html lang="pt-BR" className={`${unbounded.variable} ${onest.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-full flex-col bg-ground text-text">
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
