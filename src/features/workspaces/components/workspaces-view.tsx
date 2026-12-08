"use client";

import { Plus, SquareTerminal, User } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { ListSkeleton } from "@/components/feedback/list-skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useCreateWorkspace,
  useWorkspaces,
} from "@/features/workspaces/api/use-workspaces";
import type { WorkspaceDto } from "@/shared/contracts/workspace";
import { formatDate } from "@/shared/utils/format";

const STATUS_META: Record<
  WorkspaceDto["status"],
  { label: string; variant: "success" | "warning" | "danger" | "neutral" }
> = {
  creating: { label: "provisionando", variant: "warning" },
  ready: { label: "pronto", variant: "success" },
  error: { label: "erro", variant: "danger" },
  stopped: { label: "suspenso", variant: "neutral" },
};

function CreateWorkspaceDialog({ projectId }: { projectId: string }) {
  const create = useCreateWorkspace(projectId);
  const [branch, setBranch] = useState("");

  const handleCreate = async () => {
    try {
      const workspace = await create.mutateAsync(
        branch.trim() ? { branch: branch.trim() } : {},
      );
      toast.success(
        `Workspace pronto na branch ${workspace.branch} — ambiente isolado provisionado.`,
      );
      setBranch("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Erro ao provisionar workspace.",
      );
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-3.5 w-3.5" aria-hidden />
          Criar workspace
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo workspace</DialogTitle>
          <DialogDescription>
            Ambiente isolado com branch própria para você trabalhar sem pisar
            no trabalho dos demais. Provisionamento real da Fase 3.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="ws-branch">Branch (opcional)</Label>
            <Input
              id="ws-branch"
              placeholder="padrão do projeto quando vazio"
              value={branch}
              onChange={(event) => setBranch(event.target.value)}
            />
            <p className="text-[11px] text-muted-foreground">
              Sem valor, o workspace nasce na branch padrão do projeto.
            </p>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            size="sm"
            disabled={create.isPending}
            onClick={() => void handleCreate()}
          >
            {create.isPending ? "Provisionando..." : "Provisionar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function WorkspacesView({ projectId }: { projectId: string }) {
  const { data: workspaces, isLoading, isError } = useWorkspaces(projectId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspaces"
        description="Um ambiente por participante. Salvar não é commit: commit não é push."
        actions={<CreateWorkspaceDialog projectId={projectId} />}
      />

      {isLoading ? <ListSkeleton rows={2} /> : null}

      {isError ? (
        <EmptyState
          icon={SquareTerminal}
          title="Não foi possível carregar"
          description="Erro ao buscar os workspaces do projeto. Verifique a sessão e tente novamente."
        />
      ) : null}

      {!isLoading && !isError && (workspaces ?? []).length === 0 ? (
        <EmptyState
          icon={SquareTerminal}
          title="Nenhum workspace ainda"
          description="Crie o primeiro workspace — ambiente isolado com branch própria e arquivos do projeto."
        />
      ) : null}

      {!isLoading && !isError && (workspaces ?? []).length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {(workspaces ?? []).map((workspace) => (
            <Card key={workspace.id}>
              <CardContent className="space-y-3 pt-4">
                <div className="flex items-start justify-between gap-2">
                  <ActorChip
                    actor={{
                      id: workspace.ownerId,
                      kind: "human",
                      name: workspace.ownerName,
                    }}
                    size="sm"
                  />
                  <Badge variant={STATUS_META[workspace.status].variant}>
                    {STATUS_META[workspace.status].label}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-mono">
                    <User className="h-3 w-3" aria-hidden />
                    {workspace.branch}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">
                    criado {formatDate(workspace.createdAt)} ·{" "}
                    {workspace.containerRef ?? "sem runtime"}
                  </span>
                  <Link
                    href={`/workspaces/${workspace.id}`}
                    className={buttonVariants("secondary", "sm")}
                  >
                    <SquareTerminal className="h-3.5 w-3.5" aria-hidden />
                    Abrir IDE
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
