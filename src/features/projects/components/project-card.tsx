import { Bot, GitPullRequestArrow, FolderGit2 } from "lucide-react";
import Link from "next/link";

import { SyncBadge } from "@/components/common/sync-badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Project } from "@/shared/types/core";
import { formatRelative } from "@/shared/utils/format";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card className="transition-colors hover:border-accent/40">
      <Link href={`/projects/${project.id}`}>
        <CardContent className="space-y-3 pt-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <FolderGit2 className="h-4.5 w-4.5" aria-hidden />
              </span>
              <div>
                <h3 className="text-sm font-semibold">{project.name}</h3>
                <p className="text-[10px] text-muted-foreground">
                  {project.language}
                </p>
              </div>
            </div>
            <SyncBadge state={project.syncState} />
          </div>
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {project.description}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <GitPullRequestArrow className="h-3 w-3" aria-hidden />
              {project.openTasks} tarefas abertas
            </span>
            <span className="inline-flex items-center gap-1">
              <Bot className="h-3 w-3" aria-hidden />
              {project.activeAgents} agente
              {project.activeAgents === 1 ? "" : "s"} ativo
              {project.activeAgents === 1 ? "" : "s"}
            </span>
            <span>atualizado {formatRelative(project.updatedAt)}</span>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
