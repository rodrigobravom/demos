import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT()).legal.privacy.metaTitle };
}

export default async function PrivacidadePage() {
  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const { privacy } = (await getT()).legal;
  return (
    <LegalPage doc={privacy}>
      {contact && (
        <>
          <h2>{privacy.contact.heading}</h2>
          <p>
            {privacy.contact.lead}{" "}
            <a href={`mailto:${contact}`} className="font-medium underline underline-offset-4">{contact}</a>
          </p>
        </>
      )}
    </LegalPage>
  );
}
