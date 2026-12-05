import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="font-mono text-xs text-muted-foreground">404</p>
      <h1 className="text-xl font-semibold">Esta página não existe</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        O recurso pode ter sido movido, arquivado ou você não tem permissão de
        acesso.
      </p>
      <Link href="/dashboard" className={buttonVariants("primary", "md")}>
        Voltar ao dashboard
      </Link>
    </div>
  );
}
