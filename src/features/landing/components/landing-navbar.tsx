import { SquareTerminal } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function LandingNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-on-accent">
            <SquareTerminal className="h-4.5 w-4.5" aria-hidden />
          </span>
          <span className="text-sm font-semibold tracking-tight">
            PrivateDev
          </span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <a href="#pilares" className="transition-colors hover:text-foreground">
            Pilares
          </a>
          <a href="#portas" className="transition-colors hover:text-foreground">
            Portas de acesso
          </a>
          <a href="#fluxo" className="transition-colors hover:text-foreground">
            Como funciona
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className={buttonVariants("ghost", "sm")}>
            Entrar
          </Link>
          <Link href="/register" className={buttonVariants("primary", "sm")}>
            Criar conta
          </Link>
        </div>
      </div>
    </header>
  );
}
