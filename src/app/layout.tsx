import type { Metadata, Viewport } from "next";
import { Onest, Unbounded } from "next/font/google";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { RegisterSW } from "@/components/RegisterSW";
import { htmlLang } from "@/lib/i18n/locale";
import { getLocale, getT } from "@/lib/i18n/server";
import "./globals.css";

// Fontes variáveis: Unbounded nos títulos (usada a 800) e Onest no texto (400 e 500).
const unbounded = Unbounded({ subsets: ["latin"], variable: "--font-unbounded", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

// Título e descrição na língua da visita.
export async function generateMetadata(): Promise<Metadata> {
  const { meta } = (await getT()).common;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: meta.title,
    description: meta.description,
    appleWebApp: { capable: true, title: "MyDemos", statusBarStyle: "black-translucent" },
  };
}

export const viewport: Viewport = {
  themeColor: "#141414",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  const t = await getT();
  return (
    // O script do <head> marca html.js antes da primeira pintura: só com ele as cenas da página inicial ficam
    // altas e grudadas (sem script, cada cena é uma seção comum). suppressHydrationWarning aceita essa classe.
    <html lang={htmlLang(locale)} className={`${unbounded.variable} ${onest.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-full flex-col bg-ground text-text">
        <LocaleProvider locale={locale} t={t}>
          {children}
        </LocaleProvider>
        <RegisterSW />
      </body>
    </html>
  );
}
