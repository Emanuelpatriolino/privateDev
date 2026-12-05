import { Quote } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function Principle() {
  return (
    <section className="border-y border-border bg-surface/40">
      <div className="mx-auto max-w-3xl px-4 py-14 text-center">
        <Quote className="mx-auto h-6 w-6 text-accent" aria-hidden />
        <blockquote className="mt-4 text-balance text-xl font-medium leading-relaxed sm:text-2xl">
          A PrivateDev não vende inteligência artificial. Ela oferece o
          ambiente onde pessoas e as IAs que elas já possuem podem construir
          software juntas.
        </blockquote>
        <p className="mt-4 text-sm text-muted-foreground">
          A interface de desenvolvimento é o produto principal. As IAs são
          participantes que entram por portas diferentes.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register" className={buttonVariants("primary", "lg")}>
            Começar agora
          </Link>
          <Link href="/login" className={buttonVariants("outline", "lg")}>
            Já tenho conta
          </Link>
        </div>
      </div>
    </section>
  );
}
