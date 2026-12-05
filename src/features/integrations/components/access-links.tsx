"use client";

import { Bot, Copy, KeyRound, Plus, ShieldBan } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  useAccessLinks,
  useAgentSessions,
} from "@/features/integrations/api/use-integrations";
import type { AccessLink, AccessMode } from "@/shared/types/domain";
import { formatDate, formatRelative } from "@/shared/utils/format";

const MODE_LABELS: Record<AccessMode, string> = {
  visual: "Visual (modo agente)",
  readonly: "Somente leitura",
  mcp: "MCP",
};

const AccessLinkCard = ({
  link,
  onRevoke,
}: {
  link: AccessLink;
  onRevoke: (id: string) => void;
}) => (
  <div className="rounded-lg border border-border bg-background/50 p-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs">pdl_{link.id.slice(3)}…</span>
        <Badge variant="accent">{MODE_LABELS[link.mode]}</Badge>
        {link.revoked ? (
          <Badge variant="danger">revogado</Badge>
        ) : (
          <Badge variant="success">ativo · {link.uses} usos</Badge>
        )}
      </div>
      {!link.revoked ? (
        <Button
          size="sm"
          variant="ghost"
          className="text-danger"
          onClick={() => onRevoke(link.id)}
        >
          <ShieldBan className="h-3.5 w-3.5" aria-hidden />
          Revogar
        </Button>
      ) : null}
    </div>
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
      <span className="font-mono">{link.workspaceId}</span>
      <span>expira {formatDate(link.expiresAt)}</span>
      <span>criado por {link.createdBy.name}</span>
      <span className="inline-flex flex-wrap gap-1">
        {link.scopes.map((scope) => (
          <Badge
            key={scope}
            variant="outline"
            className="px-1.5 py-0 font-mono text-[10px]"
          >
            {scope}
          </Badge>
        ))}
      </span>
      <Button
        size="sm"
        variant="ghost"
        className="h-6 px-2"
        onClick={() => toast.success("Link copiado (simulação)")}
      >
        <Copy className="h-3 w-3" aria-hidden />
        copiar
      </Button>
    </div>
  </div>
);

const AgentSessionsCard = () => {
  const { data: sessions } = useAgentSessions();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sessões de agentes</CardTitle>
        <CardDescription>
          Origem, provedor e quem delegou — visíveis ao dono, revogáveis a um
          clique. O botão de emergência revoga todos os acessos de IA.
        </CardDescription>
      </CardHeader>
      <div className="space-y-2 px-4 pb-4">
        {(sessions ?? []).map((session) => (
          <div
            key={session.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-background/50 p-3"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Bot className="h-3.5 w-3.5 text-info" aria-hidden />
                {session.provider}
              </span>
              <Badge variant="outline">{session.origin}</Badge>
              <span className="text-muted-foreground">
                {session.workspaceId} · ativo {" "}
                {formatRelative(session.lastActivityAt)}
              </span>
            </div>
            <ActorChip
              actor={{
                id: session.id,
                kind: "human",
                name: session.delegatedBy,
              }}
              size="sm"
            />
          </div>
        ))}
      </div>
      <div className="border-t border-border px-4 py-3">
        <Button
          variant="danger"
          size="sm"
          onClick={() =>
            toast.error("Todos os acessos de IA revogados (simulação)")
          }
        >
          <ShieldBan className="h-3.5 w-3.5" aria-hidden />
          Revogar todos os acessos de IA
        </Button>
      </div>
    </Card>
  );
};

const CreateLinkDialog = () => {
  const [mode, setMode] = useState<AccessMode>("visual");
  const [agentWorkspace, setAgentWorkspace] = useState(true);
  const [scopes, setScopes] = useState("fs:read, fs:write, run:sandbox");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-3.5 w-3.5" aria-hidden />
          Criar link
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo link de acesso</DialogTitle>
          <DialogDescription>
            Token de 256 bits (prefixo pdl_), guardado apenas como hash.
            Expiração padrão de 24 h, máximo de 7 dias.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>Modo</Label>
            <Select value={mode} onValueChange={(value) => setMode(value as AccessMode)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="visual">{MODE_LABELS.visual}</SelectItem>
                <SelectItem value="mcp">{MODE_LABELS.mcp}</SelectItem>
                <SelectItem value="readonly">{MODE_LABELS.readonly}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {mode === "readonly" ? (
            <p className="rounded-lg border border-border bg-background/50 p-3 text-xs text-muted-foreground">
              No modo leitura a IA não edita nada: lê o projeto em texto puro,
              sem login, e devolve um diff que você aplica em Copiar e colar →
              Importar patch (seção 7.8 do plano). Demonstração:{" "}
              <span className="font-mono text-accent">/a/pdl_leitura</span>
            </p>
          ) : null}
          <label className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background/50 p-3 text-sm">
            <span>
              Apontar para workspace de agente (branch própria)
              <span className="block text-[11px] text-muted-foreground">
                Acesso ao workspace pessoal do dono fica sujeito à política
                &quot;pedir&quot;.
              </span>
            </span>
            <Switch
              checked={agentWorkspace}
              onCheckedChange={setAgentWorkspace}
              aria-label="Workspace de agente"
            />
          </label>
          <div className="space-y-1.5">
            <Label htmlFor="link-scopes">Escopos</Label>
            <Input
              id="link-scopes"
              value={scopes}
              onChange={(event) => setScopes(event.target.value)}
              className="font-mono text-xs"
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            size="sm"
            onClick={() =>
              toast.success(
                `Link criado no modo ${MODE_LABELS[mode]} (simulação) — copie e cole no chat da sua IA`,
              )
            }
          >
            Gerar link
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export function AccessLinksSection({ projectId }: { projectId: string }) {
  const { data: links } = useAccessLinks(projectId);
  const [toRevoke, setToRevoke] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-accent" aria-hidden />
            Links de acesso
          </CardTitle>
          <CardDescription>
            Escopo, prazo e modo definidos por você. Revogação interrompe o
            acesso imediatamente. Nunca pedimos senha, cookie ou token pessoal.
          </CardDescription>
        </CardHeader>
        <div className="space-y-3 px-4 pb-4">
          {(links ?? []).map((link) => (
            <AccessLinkCard
              key={link.id}
              link={link}
              onRevoke={setToRevoke}
            />
          ))}
        </div>
        <div className="border-t border-border px-4 py-3">
          <CreateLinkDialog />
        </div>
      </Card>

      <AgentSessionsCard />

      <ConfirmDialog
        open={toRevoke !== null}
        onOpenChange={() => setToRevoke(null)}
        title="Revogar link de acesso"
        description="A sessão do agente encerra imediatamente e o token deixa de funcionar. O trabalho já salvo permanece no workspace."
        confirmLabel="Revogar"
        variant="danger"
        onConfirm={() => {
          setToRevoke(null);
          toast.success("Link revogado (simulação)");
        }}
      />
    </div>
  );
}
