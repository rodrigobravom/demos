import { Suspense } from "react";
import Link from "next/link";
import { LegalFooter } from "@/components/LegalFooter";
import { Wordmark } from "@/components/Mark";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar — MyDemos" };

export default function EntrarPage() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-4 py-12">
        <div className="flex flex-col items-center gap-6 text-center">
          <Link href="/" aria-label="MyDemos, página inicial">
            <Wordmark size={32} />
          </Link>
          <div>
            <h1 className="text-xl font-semibold">Entrar</h1>
            <p className="mt-1 text-sm text-muted">Suas demos ficam guardadas na sua conta.</p>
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
