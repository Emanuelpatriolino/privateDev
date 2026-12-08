"use client";

import { Bot, ShieldAlert, GitPullRequestArrow, ListChecks } from "lucide-react";

import { StatCard } from "@/components/common/stat-card";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { ActivityFeed } from "@/features/activity/components/activity-feed";
import { useProjectAudit } from "@/features/activity/api/use-activity";
import { useApprovals } from "@/features/approvals/api/use-approvals";
import { ApprovalList } from "@/features/approvals/components/approvals-view";
import { useTasks } from "@/features/tasks/api/use-tasks";
import { TaskListItem } from "@/features/tasks/components/task-list-item";
import { useProject } from "@/features/projects/api/use-projects";

export function ProjectOverviewView({ projectId }: { projectId: string }) {
  const { data: project } = useProject(projectId);
  const { data: tasks } = useTasks(projectId);
  const { data: approvals } = useApprovals(projectId);
  const { data: activity } = useProjectAudit(projectId);

  const inProgress = (tasks ?? []).filter(
    (task) => task.status === "in_progress" || task.status === "review",
  );
  const pending = (approvals ?? []).filter(
    (approval) => approval.status === "pending",
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Tarefas abertas"
          value={project?.openTasks ?? "—"}
          icon={ListChecks}
          tone="accent"
        />
        <StatCard
          label="Agentes ativos"
          value={project?.activeAgents ?? 0}
          icon={Bot}
          hint="por links, MCP e agentes locais"
        />
        <StatCard
          label="Aprovações pendentes"
          value={pending.length}
          icon={ShieldAlert}
          tone={pending.length > 0 ? "warning" : "neutral"}
        />
        <StatCard
          label="PRs abertos"
          value={(tasks ?? []).filter((task) => task.status === "review").length}
          icon={GitPullRequestArrow}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold">Tarefas em andamento</h2>
          <div className="space-y-2">
            {inProgress.map((task) => (
              <TaskListItem key={task.id} task={task} />
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold">
            Aprovações esperando você
          </h2>
          <ApprovalList approvals={pending} compact />
        </section>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Atividade do projeto</h2>
          <CardDescription>
            toda ação registra o ator completo, inclusive IAs delegadas
          </CardDescription>
        </div>
        <ActivityFeed events={(activity ?? []).slice(0, 6)} />
      </section>

      <Card>
        <CardContent className="pt-4">
          <CardTitle>Workspaces isolados</CardTitle>
          <CardDescription className="mt-1 max-w-2xl">
            Cada participante — humano ou agente — trabalha em seu próprio
            workspace, com branch própria e contêiner isolado. O humano revisa
            o diff do agente e incorpora por merge, cherry-pick ou PR.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
