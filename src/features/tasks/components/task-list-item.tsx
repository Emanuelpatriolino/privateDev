import { GitBranch } from "lucide-react";

import { ActorChip } from "@/components/common/actor-chip";
import { Badge } from "@/components/ui/badge";
import { TASK_STATUS_META } from "@/shared/constants";
import type { Task, TaskStatus } from "@/shared/types/domain";

const STATUS_VARIANT = {
  backlog: "neutral",
  todo: "outline",
  in_progress: "info",
  review: "warning",
  done: "success",
} as const;

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge variant={STATUS_VARIANT[status]}>
      {TASK_STATUS_META[status].label}
    </Badge>
  );
}

export interface TaskListItemProps {
  task: Task;
  onOpen?: ((task: Task) => void) | undefined;
}

export function TaskListItem({ task, onOpen }: TaskListItemProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen?.(task)}
      className="flex w-full flex-col gap-2 rounded-lg border border-border bg-surface p-3.5 text-left transition-colors hover:border-accent/40 hover:bg-surface-2/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">{task.title}</span>
        <TaskStatusBadge status={task.status} />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <ActorChip actor={task.assignee} size="sm" />
        {task.aiProvider ? (
          <Badge variant="info" className="px-1.5 py-0 text-[10px]">
            com {task.aiProvider}
          </Badge>
        ) : null}
        {task.branch ? (
          <span className="inline-flex items-center gap-1 font-mono text-[11px]">
            <GitBranch className="h-3 w-3" aria-hidden />
            {task.branch}
          </span>
        ) : null}
        {task.dueDate ? <span>prazo {task.dueDate}</span> : null}
      </div>
    </button>
  );
}
