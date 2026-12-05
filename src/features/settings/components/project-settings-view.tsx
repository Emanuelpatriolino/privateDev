"use client";

import { KeyRound, Lock, Plus, ShieldOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { PageHeader } from "@/components/layout/page-header";
import { SyncBadge } from "@/components/common/sync-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TD, TH, TR } from "@/components/ui/table";
import {
  POLICIES,
  POLICY_LABELS,
  PROJECT_SECRETS,
  PROTECTED_BRANCHES,
} from "@/mocks/settings";
import { formatDate } from "@/shared/utils/format";

const POLICY_VARIANT = {
  allow: "success",
  ask: "warning",
  deny: "danger",
  role: "info",
  external: "neutral",
} as const;

const PolicyTable = () => (
  <Card>
    <CardHeader>
      <CardTitle>Política por operação</CardTitle>
      <CardDescription>
        Padrões da plataforma. As linhas marcadas como fixas não podem ser
        afrouxadas pelo projeto.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Table>
        <thead>
          <tr>
            <TH>Operação</TH>
            <TH>Humano</TH>
            <TH>IA</TH>
            <TH>Observação</TH>
          </tr>
        </thead>
        <tbody>
          {POLICIES.map((row) => (
            <TR key={row.operation}>
              <TD className="font-medium">{row.operation}</TD>
              <TD>
                <Badge variant={POLICY_VARIANT[row.human]}>
                  {POLICY_LABELS[row.human]}
                </Badge>
              </TD>
              <TD>
                <Badge variant={POLICY_VARIANT[row.ai]}>
                  {POLICY_LABELS[row.ai]}
                </Badge>
              </TD>
              <TD className="text-xs text-muted-foreground">
                {row.note ?? "—"}
                {row.note === "Fixa" ? " (fixa)" : ""}
              </TD>
            </TR>
          ))}
        </tbody>
      </Table>
    </CardContent>
    <CardFooter>
      <Button
        size="sm"
        variant="secondary"
        onClick={() =>
          toast.info("Endurecer políticas chega com o backend da Fase 1")
        }
      >
        <Lock className="h-3.5 w-3.5" aria-hidden />
        Endurecer padrões
      </Button>
    </CardFooter>
  </Card>
);

const RemotesCard = () => (
  <Card>
    <CardHeader>
      <CardTitle>Remoto oficial</CardTitle>
      <CardDescription>
        O GitHub é o repositório oficial; CI/CD e deploy ficam lá.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <div className="rounded-lg border border-border bg-background/50 p-3">
        <p className="font-mono text-xs">
          origin https://github.com/devcoletiva/youlinkup.git
        </p>
        <div className="mt-2 flex items-center gap-2">
          <Badge variant="outline">GitHub App</Badge>
          <span className="font-mono text-[10px] text-muted-foreground">
            installation gh-app-4711
          </span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Push via broker de credenciais: token de instalação de 1 h, restrito
          ao repositório, nunca em arquivo ou log.
        </p>
      </div>
    </CardContent>
    <CardFooter>
      <SyncBadge state="ahead" />
      <span className="ml-2 text-xs text-muted-foreground">
        2 commits à frente do GitHub
      </span>
    </CardFooter>
  </Card>
);

const ProtectedBranchesCard = () => (
  <Card>
    <CardHeader>
      <CardTitle>Branches protegidas</CardTitle>
      <CardDescription>
        Push direto é negado para humanos e IAs; mudanças entram por PR com
        revisão.
      </CardDescription>
    </CardHeader>
    <CardContent className="flex flex-wrap gap-2">
      {PROTECTED_BRANCHES.map((branch) => (
        <Badge key={branch} variant="danger" className="font-mono">
          {branch}
        </Badge>
      ))}
    </CardContent>
    <CardFooter>
      <Button
        size="sm"
        variant="secondary"
        onClick={() => toast.info("Gerido no GitHub + política local (Fase 4)")}
      >
        <ShieldOff className="h-3.5 w-3.5" aria-hidden />
        Editar proteções
      </Button>
    </CardFooter>
  </Card>
);

const SecretsCard = () => {
  const [secretToRevoke, setSecretToRevoke] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Segredos do projeto</CardTitle>
        <CardDescription>
          Cofre cifrado (AES-256-GCM). Injeção apenas em processos
          autorizados, com redação de saídas.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <thead>
            <tr>
              <TH>Chave</TH>
              <TH>Atualizado por</TH>
              <TH>Em</TH>
              <TH aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {PROJECT_SECRETS.map((secret) => (
              <TR key={secret.key}>
                <TD className="font-mono text-xs">{secret.key}</TD>
                <TD className="text-muted-foreground">
                  {secret.updatedBy.name}
                </TD>
                <TD className="text-muted-foreground">
                  {formatDate(secret.updatedAt)}
                </TD>
                <TD>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger"
                    onClick={() => setSecretToRevoke(secret.key)}
                  >
                    Remover
                  </Button>
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </CardContent>
      <CardFooter>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => toast.info("Adição de segredos chega com o backend")}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          Novo segredo
        </Button>
      </CardFooter>

      <ConfirmDialog
        open={secretToRevoke !== null}
        onOpenChange={() => setSecretToRevoke(null)}
        title="Remover segredo"
        description={`O valor de ${secretToRevoke ?? ""} será apagado do cofre. Processos em execução continuam com a cópia em memória até serem encerrados.`}
        confirmLabel="Remover"
        variant="danger"
        onConfirm={() => {
          setSecretToRevoke(null);
          toast.success("Segredo removido (simulação)");
        }}
      />
    </Card>
  );
};

export function ProjectSettingsView() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Configurações do projeto"
        description="Políticas por operação (humano × IA), remotos oficiais, branches protegidas e segredos."
      />
      <PolicyTable />
      <div className="grid gap-6 lg:grid-cols-2">
        <RemotesCard />
        <ProtectedBranchesCard />
      </div>
      <SecretsCard />
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <KeyRound className="h-3.5 w-3.5" aria-hidden />
        Deploy nunca é executado pela PrivateDev — a plataforma só observa os
        status de CI e deploy.
      </p>
    </div>
  );
}
