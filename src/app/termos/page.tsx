import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).legal.terms.metaTitle };
}

export default async function TermosPage() {
  return <LegalPage doc={(await getT()).legal.terms} />;
}
