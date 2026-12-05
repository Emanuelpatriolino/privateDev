"use client";

import { Bot, GitBranch, Plus, User } from "lucide-react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { useWorkspaces } from "@/features/workspaces/api/use-workspaces";
import { WORKSPACE_STATES_LABELS } from "@/mocks/workspaces";
import { SyncBadge } from "@/components/common/sync-badge";
import { formatRelative } from "@/shared/utils/format";

const STATE_VARIANT = {
  provisioning: "info",
  running: "success",
  idle: "neutral",
  archived: "outline",
} as const;

export function WorkspacesView({ projectId }: { projectId: string }) {
  const { data: workspaces } = useWorkspaces(projectId);
  const list = workspaces ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspaces"
        description="Um workspace por participante — humano ou agente — com branch própria, contêiner isolado e volume persistente."
        actions={
          <button
            type="button"
            className={buttonVariants("primary", "sm")}
            onClick={() => toast.info("Provisionamento real chega na Fase 3")}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Novo workspace
          </Button>
        }
      />

      {list.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="Nenhum workspace"
          description="Crie um workspace para começar a trabalhar neste projeto."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((workspace) => (
            <Card key={workspace.id}>
              <CardContent className="space-y-3 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                      {workspace.type === "agent" ? (
                        <Bot className="h-4 w-4" aria-hidden />
                      ) : (
                        <User className="h-4 w-4" aria-hidden />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-medium">{workspace.owner.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {workspace.type === "agent"
                          ? `agente · ${workspace.owner.provider ?? "IA"}`
                          : "pessoal"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={STATE_VARIANT[workspace.state]}>
                      {WORKSPACE_STATES_LABELS[workspace.state]}
                    </Badge>
                    <SyncBadge state={workspace.syncState} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-mono">
                    <GitBranch className="h-3 w-3" aria-hidden />
                    {workspace.branch}
                  </span>
                  <span className="font-mono">{workspace.container}</span>
                  {workspace.unsavedFiles > 0 ? (
                    <span className="text-warning">
                      {workspace.unsavedFiles} arquivo(s) não salvo(s)
                    </span>
                  ) : null}
                  <span>criado {formatRelative(workspace.createdAt)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <ActorChip actor={workspace.owner} size="sm" />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      toast.info(
                        "A IDE abre em /workspaces/[id] — tela cheia fora do shell (Fase 3)",
                      )
                    }
                  >
                    Abrir IDE
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
