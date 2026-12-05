"use client";

import { GitBranch, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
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
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTasks } from "@/features/tasks/api/use-tasks";
import { TASK_STATUS_META } from "@/shared/constants";
import type { Task, TaskStatus } from "@/shared/types/domain";
import { TASKS } from "@/mocks/tasks";

const COLUMNS: TaskStatus[] = [
  "backlog",
  "todo",
  "in_progress",
  "review",
  "done",
];

const PRIORITY_VARIANT = {
  high: "danger",
  medium: "warning",
  low: "neutral",
} as const;

function TaskDetailsDialog({
  task,
  open,
  onOpenChange,
  onStatusChange,
}: {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}) {
  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{task.title}</DialogTitle>
          <DialogDescription>
            Responsável humano e IA sempre identificados; a autoria vai no
            commit (Co-authored-by).
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <p className="text-sm text-muted-foreground">{task.description}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            <ActorChip actor={task.assignee} size="sm" />
            {task.aiProvider ? (
              <Badge variant="info">executado com {task.aiProvider}</Badge>
            ) : null}
            <Badge variant={PRIORITY_VARIANT[task.priority]}>
              prioridade {task.priority}
            </Badge>
            {task.dueDate ? <span>prazo {task.dueDate}</span> : null}
          </div>
          {task.branch ? (
            <p className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
              <GitBranch className="h-3 w-3" aria-hidden />
              {task.branch}
            </p>
          ) : null}
          {task.files && task.files.length > 0 ? (
            <div className="space-y-1.5">
              <Label>Arquivos envolvidos</Label>
              <ul className="space-y-1">
                {task.files.map((file) => (
                  <li key={file} className="font-mono text-xs text-muted-foreground">
                    {file}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {task.comments.length > 0 ? (
            <div className="space-y-2">
              <Label>Comentários</Label>
              {task.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-lg border border-border bg-background/50 p-3 text-xs"
                >
                  <ActorChip actor={comment.author} size="sm" showDelegator />
                  <p className="mt-2 text-muted-foreground">{comment.body}</p>
                </div>
              ))}
            </div>
          ) : null}
          <div className="space-y-1.5">
            <Label>Mover para</Label>
            <Select
              value={task.status}
              onValueChange={(value) =>
                onStatusChange(task.id, value as TaskStatus)
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COLUMNS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {TASK_STATUS_META[status].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TasksView({ projectId }: { projectId: string }) {
  const { data: fetched, isLoading } = useTasks(projectId);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [selected, setSelected] = useState<Task | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const board = tasks ?? fetched ?? TASKS.filter((t) => t.projectId === projectId);

  const openTask = (task: Task) => {
    setSelected(task);
    setDialogOpen(true);
  };

  const changeStatus = (taskId: string, status: TaskStatus) => {
    setTasks(
      board.map((task) =>
        task.id === taskId ? { ...task, status } : task,
      ),
    );
    setSelected((current) =>
      current && current.id === taskId ? { ...current, status } : current,
    );
    toast.success(`Tarefa movida para ${TASK_STATUS_META[status].label}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tarefas"
        description="Uma tarefa pode ser atribuída a uma pessoa ou a uma pessoa + IA. O quadro é local nesta fase; sincronização real chega com o backend."
      />

      {isLoading && !board.length ? (
        <p className="text-sm text-muted-foreground">Carregando...</p>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {COLUMNS.map((status) => {
            const columnTasks = board.filter((task) => task.status === status);
            return (
              <section key={status} className="w-64 shrink-0 space-y-2">
                <header className="flex items-center justify-between px-1">
                  <h3 className="text-xs font-semibold text-muted-foreground">
                    {TASK_STATUS_META[status].label}
                  </h3>
                  <Badge variant="outline">{columnTasks.length}</Badge>
                </header>
                <div className="space-y-2 rounded-lg border border-border bg-surface/40 p-2">
                  {columnTasks.map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => openTask(task)}
                      className="w-full space-y-2 rounded-md border border-border bg-surface p-3 text-left text-xs transition-colors hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                    >
                      <p className="text-sm font-medium leading-5">
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ActorChip actor={task.assignee} size="sm" />
                        {task.aiProvider ? (
                          <Badge variant="info" className="px-1.5 py-0 text-[10px]">
                            {task.aiProvider}
                          </Badge>
                        ) : null}
                        <Badge variant={PRIORITY_VARIANT[task.priority]} className="px-1.5 py-0 text-[10px]">
                          {task.priority}
                        </Badge>
                      </div>
                    </button>
                  ))}
                  {columnTasks.length === 0 ? (
                    <p className="px-1 py-3 text-[11px] text-muted-foreground">
                      Nada aqui por enquanto.
                    </p>
                  ) : null}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <TaskDetailsDialog
        task={selected}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onStatusChange={changeStatus}
      />

      <Button
        variant="outline"
        size="sm"
        onClick={() => toast.info("Criar tarefa chega com o backend (Fase 7)")}
      >
        <Plus className="h-3.5 w-3.5" aria-hidden />
        Nova tarefa
      </Button>
    </div>
  );
}
