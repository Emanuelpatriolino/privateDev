"use client";

import { Bot } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const CAPABILITIES = [
  "Ler a árvore de arquivos e o conteúdo em texto puro (/agent/raw/...)",
  "Editar arquivos com <textarea> e botão Salvar rotulado (baseHash)",
  "Executar comandos de terminal com botão Executar",
  "Registrar relatórios e decisões na memória técnica",
];

const LIMITS = [
  "Push em branch protegida: sempre negado",
  "Push de branch própria: pede aprovação humana",
  "Aprovar ou mesclar PR: sempre negado para IAs",
  "Membros, credenciais e links: sempre negado",
];

export function AgentGuide() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <Bot className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h1 className="text-lg font-semibold tracking-tight">
            Guia do agente
          </h1>
          <p className="text-sm text-muted-foreground">
            Você está operando o workspace{" "}
            <span className="font-mono text-xs">ws-agent-claude</span> do
            projeto YouLinkUp, por delegação de Ana Ribeiro.
          </p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-4">
          <Badge variant="accent">O que você pode fazer</Badge>
          <ul className="mt-3 space-y-2">
            {CAPABILITIES.map((capability) => (
              <li key={capability} className="text-sm text-muted-foreground">
                {capability}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <Badge variant="danger">Limites fixos</Badge>
          <ul className="mt-3 space-y-2">
            {LIMITS.map((limit) => (
              <li key={limit} className="text-sm text-muted-foreground">
                {limit}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Esta interface usa HTML simples e semântico de propósito: sem hover,
        sem arrastar, sem atalhos. Estados são descritos em texto (ex.:
        &quot;Salvo às 14:02&quot;). Se uma operação falhar, reporte — nunca
        presuma que foi executada.
      </p>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/agent/files"
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm hover:bg-surface-2"
        >
          1. Ver árvore de arquivos
        </Link>
        <Link
          href="/agent/terminal"
          className="rounded-md border border-border bg-surface px-3 py-2 text-sm hover:bg-surface-2"
        >
          2. Abrir terminal
        </Link>
      </div>
    </div>
  );
}
