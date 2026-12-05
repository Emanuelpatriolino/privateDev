import { Bot, Clock, KeyRound, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ReadEntry } from "@/features/read-mode/components/read-entry";
import {
  DEMO_READ_TOKEN,
  DEMO_VISUAL_TOKEN,
} from "@/shared/constants";

export const metadata: Metadata = { title: "Link de acesso" };

const VISUAL_LINK = {
  workspace: "YouLinkUp · workspace de agente (Claude, delegado por Ana)",
  mode: "Modo visual",
  scopes: ["fs:read", "fs:write", "run:sandbox", "git:commit"],
  expires: "2026-12-05T15:00:00-03:00",
};

function VisualEntry({ token }: { token: string }) {
  const maskedToken = `${token.slice(0, 8)}...`;
  return (
    <AuthCard
      title="Link de acesso de agente"
      description="Este link foi gerado pelo proprietário do workspace. Ele é trocado por uma sessão de agente curta ao entrar."
      footer={
        <span>
          Sessões ativas ficam visíveis ao dono do workspace e podem ser
          revogadas a qualquer momento.
        </span>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/50 p-3 text-xs">
          <KeyRound className="h-4 w-4 shrink-0 text-accent" aria-hidden />
          <span className="font-mono text-muted-foreground">{maskedToken}</span>
        </div>
        <div className="space-y-2 rounded-lg border border-border p-3 text-sm">
          <p className="font-medium">{VISUAL_LINK.workspace}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="accent">
              <Bot className="h-3 w-3" aria-hidden />
              {VISUAL_LINK.mode}
            </Badge>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden />
              Expira em{" "}
              {new Date(VISUAL_LINK.expires).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {VISUAL_LINK.scopes.map((scope) => (
              <Badge key={scope} variant="outline" className="font-mono">
                {scope}
              </Badge>
            ))}
          </div>
        </div>
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
            aria-hidden
          />
          Acesso autorizado pelo dono. Push em branch protegida e merge
          permanecem negados para agentes. Push de branch própria pede
          aprovação humana.
        </p>
        <Link
          href="/agent"
          className={buttonVariants("primary", "md") + " w-full"}
        >
          <Bot className="h-4 w-4" aria-hidden />
          Entrar como agente
        </Link>
        <p className="text-center text-[11px] text-muted-foreground">
          Só precisa ler o projeto? Peça ao dono um link{" "}
          <Link href={`/a/${DEMO_READ_TOKEN}`} className="text-accent hover:underline">
            somente leitura
          </Link>
          .
        </p>
      </div>
    </AuthCard>
  );
}

function InvalidEntry({ token }: { token: string }) {
  return (
    <AuthCard
      title="Link inválido"
      description="Este token não existe, expirou ou foi revogado pelo proprietário."
      footer={
        <Link href="/" className="text-accent hover:underline">
          Voltar para o início
        </Link>
      }
    >
      <p className="text-sm text-muted-foreground">
        Gere um novo link no painel do projeto (Integrações → Links de acesso)
        e cole-o no chat da sua IA. Links de leitura usam a forma{" "}
        <span className="font-mono">/a/&lt;token&gt;</span> com escopo{" "}
        <span className="font-mono">fs:read</span> e validade curta
        {token ? "" : " — o token recebido estava vazio"}.
      </p>
    </AuthCard>
  );
}

export default async function AccessLinkPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (token === DEMO_READ_TOKEN) return <ReadEntry token={token} />;
  if (token === DEMO_VISUAL_TOKEN) return <VisualEntry token={token} />;
  return <InvalidEntry token={token} />;
}
