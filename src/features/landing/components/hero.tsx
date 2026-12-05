import { ArrowRight, Lock, Server, Users2 } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pt-20 pb-16 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-accent/15 blur-3xl"
      />
      <div className="relative mx-auto max-w-3xl">
        <Badge variant="accent" className="mb-5">
          <Lock className="h-3 w-3" aria-hidden />
          Instância privada · GitHub oficial · CI/CD externo
        </Badge>
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          Seu código, seu servidor, seus colaboradores —{" "}
          <span className="text-accent">e as IAs que você já usa.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
          A PrivateDev é a infraestrutura onde o trabalho acontece: editor,
          terminal Linux, workspaces isolados, tarefas e memória técnica. Cada
          pessoa usa a própria conta de IA — gratuita ou paga, de qualquer
          provedor. A IA é opcional; o desenvolvimento manual é totalmente
          independente.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/register" className={buttonVariants("primary", "lg")}>
            Criar meu ambiente
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/projects" className={buttonVariants("outline", "lg")}>
            Ver o ambiente
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-accent" aria-hidden />
            Push sai daqui para o GitHub oficial
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users2 className="h-3.5 w-3.5 text-accent" aria-hidden />
            Humanos e IAs no mesmo projeto
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-accent" aria-hidden />
            Nenhuma API paga obrigatória
          </span>
        </div>
      </div>
    </section>
  );
}
