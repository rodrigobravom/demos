import { Suspense } from "react";
import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { LegalFooter } from "@/components/LegalFooter";
import { getT } from "@/lib/i18n/server";
import { Mark } from "@/components/Mark";
import { LoginForm } from "./LoginForm";

export async function generateMetadata() {
  return { title: (await getT()).app.login.metaTitle };
}

export default async function EntrarPage() {
  const { login } = (await getT()).app;
  return (
    <>
      <div className="flex justify-end px-4 pt-3 md:px-8">
        <LanguageSwitch />
      </div>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-4 py-12">
        <div className="flex flex-col items-center gap-6 text-center">
          <Link href="/" aria-label={login.home}>
            <Mark size={88} />
          </Link>
          <div>
            <h1 className="font-display text-[28px] leading-[1.04] tracking-[-0.03em] uppercase">
              {login.title[0]}
              <br />
              {login.title[1]}
            </h1>
            <p className="mt-3 text-base text-muted">{login.subtitle}</p>
          </div>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </main>
      <LegalFooter />
    </>
  );
}
