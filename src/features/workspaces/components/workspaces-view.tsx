"use client";

import { Bot, Plus, User, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { SyncBadge } from "@/components/common/sync-badge";
import { PageHeader } from "@/components/layout/page-header";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useWorkspaces } from "@/features/workspaces/api/use-workspaces";
import { WORKSPACE_STATES_LABELS } from "@/mocks/workspaces";
import type { WorkspaceType } from "@/shared/types/core";
import { formatDate } from "@/shared/utils/format";

function CreateWorkspaceDialog({ projectId }: { projectId: string }) {
  const [type, setType] = useState<WorkspaceType>("personal");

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
            Clone, branch própria, contêiner isolado e terminal. Provisionamento
            real chega na Fase 3.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>Tipo</Label>
            <Select
              value={type}
              onValueChange={(value) => setType(value as WorkspaceType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">Pessoal (humano)</SelectItem>
                <SelectItem value="agent">Agente (IA delegada)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-[11px] text-muted-foreground">
              Branch gerada: {" "}
              <span className="font-mono">
                {type === "personal" ? "ws/<pessoa>-<slug>" : "agent/<provedor>-<pessoa>-<slug>"}
              </span>
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ws-name">Identificador</Label>
            <Input id="ws-name" placeholder="ex.: emanuel-main" />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            size="sm"
            onClick={() =>
              toast.success(
                `Workspace ${type} criado para o projeto ${projectId} (simulação)`,
              )
            }
          >
            Provisionar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function WorkspacesView({ projectId }: { projectId: string }) {
  const { data: workspaces, isLoading } = useWorkspaces(projectId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspaces"
        description="Um ambiente por participante. Workspaces ociosos são suspensos; o volume persiste."
        actions={<CreateWorkspaceDialog projectId={projectId} />}
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Carregando...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {(workspaces ?? []).map((workspace) => (
            <Card key={workspace.id}>
              <CardContent className="space-y-3 pt-4">
                <div className="flex items-start justify-between gap-2">
                  <ActorChip
                    actor={workspace.owner}
                    size="sm"
                    showDelegator
                  />
                  <Badge
                    variant={
                      workspace.state === "running"
                        ? "success"
                        : workspace.state === "idle"
                          ? "warning"
                          : "neutral"
                    }
                  >
                    {WORKSPACE_STATES_LABELS[workspace.state]}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-mono">
                    {workspace.type === "agent" ? (
                      <Bot className="h-3 w-3" aria-hidden />
                    ) : (
                      <User className="h-3 w-3" aria-hidden />
                    )}
                    {workspace.branch}
                  </span>
                  <SyncBadge state={workspace.syncState} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">
                    criado {formatDate(workspace.createdAt)} ·{" "}
                    {workspace.container}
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
      )}
    </div>
  );
}
