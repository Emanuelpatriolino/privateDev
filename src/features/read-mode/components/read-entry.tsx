import {
  BookOpen,
  Check,
  ClipboardPaste,
  EyeOff,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { AuthCard } from "@/features/auth/components/auth-card";

/**
 * Entrada do modo leitura por link (seção 7.8 do plano): sem login,
 * somente leitura, texto puro e páginas pequenas para IAs de chat.
 */
const CONDITIONS = [
  "Texto simples, sem depender de JavaScript — a visão raw funciona direto no HTML.",
  "Sem login — o token vai na própria URL, com acesso somente leitura e validade curta.",
  "Alcançável pela internet pública pelo seu servidor.",
  "Páginas navegáveis por links — o índice lista os arquivos para a IA percorrer sozinha.",
  "Páginas pequenas — arquivos grandes são paginados em blocos de 200 linhas.",
];

export function ReadEntry({ token }: { token: string }) {
  return (
    <AuthCard
      title="Link de acesso — somente leitura"
      description="Uma IA de chat com acesso a páginas web lê o projeto, aponta o erro (arquivo, linha e motivo) e devolve um diff. Você aplica a correção pela importação de patch — a IA não edita nada por este link."
      footer={
        <span className="flex items-start gap-2">
          <ShieldAlert
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning"
            aria-hidden
          />
          O token na URL pode vazar por histórico e logs: o acesso é somente
          leitura, expira rápido e pode ser revogado a qualquer momento pelo
          dono do workspace.
        </span>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">
            <EyeOff className="h-3 w-3" aria-hidden />
            somente leitura
          </Badge>
          <Badge variant="outline">sem cookie de sessão</Badge>
          <Badge variant="outline">TTL curto</Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {token.slice(0, 8)}…
          </span>
        </div>
        <ul className="space-y-2">
          {CONDITIONS.map((condition) => (
            <li
              key={condition}
              className="flex items-start gap-2 text-sm text-muted-foreground"
            >
              <Check
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
                aria-hidden
              />
              {condition}
            </li>
          ))}
        </ul>
        <Link
          href={`/a/${token}/arquivos`}
          className={buttonVariants("secondary", "md") + " w-full"}
        >
          <BookOpen className="h-4 w-4" aria-hidden />
          Abrir índice de arquivos
        </Link>
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ClipboardPaste className="h-3 w-3 shrink-0" aria-hidden />
          A correção volta como diff unificado e entra em Integrações → Copiar e
          colar → Importar patch.
        </p>
      </div>
    </AuthCard>
  );
}
