import { SquareTerminal } from "lucide-react";
import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-on-accent">
            <SquareTerminal className="h-3.5 w-3.5" aria-hidden />
          </span>
          PrivateDev — ambiente privado de desenvolvimento colaborativo
        </div>
        <nav className="flex items-center gap-4 text-xs text-muted-foreground">
          <Link href="/login" className="hover:text-foreground">
            Entrar
          </Link>
          <Link href="/register" className="hover:text-foreground">
            Criar conta
          </Link>
          <span>GitHub oficial · CI/CD externo</span>
        </nav>
      </div>
    </footer>
  );
}
