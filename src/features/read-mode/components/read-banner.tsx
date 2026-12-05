import { EyeOff } from "lucide-react";
import Link from "next/link";

/** Banner fixo do modo leitura: avisa que a visão é somente leitura. */
export function ReadBanner() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs">
      <span className="flex items-center gap-2 text-muted-foreground">
        <EyeOff className="h-3.5 w-3.5 shrink-0 text-info" aria-hidden />
        Modo leitura por link — sem login, somente leitura. A IA não edita nada
        por aqui.
      </span>
      <Link href="/integrations" className="text-accent hover:underline">
        Aplicar correção? Importe o patch na PrivateDev
      </Link>
    </div>
  );
}
