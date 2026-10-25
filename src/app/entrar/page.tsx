import { Suspense } from "react";
import Link from "next/link";
import { LegalFooter } from "@/components/LegalFooter";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar — Demos" };

export default function EntrarPage() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-4 py-12">
        <div className="text-center">
          <Link href="/" className="text-3xl font-bold tracking-tight">
            Demos
          </Link>
          <p className="mt-2 text-muted">Entre para acessar suas demos.</p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </main>
      <LegalFooter />
    </>
  );
}
