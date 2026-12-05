"use client";

import { Bot, FolderKanban, GitBranch, ShieldAlert } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { StatCard } from "@/components/common/stat-card";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { ActivityFeed } from "@/features/activity/components/activity-feed";
import { useRecentActivity } from "@/features/activity/api/use-activity";
import { useProjects } from "@/features/projects/api/use-projects";
import { ProjectCard } from "@/features/projects/components/project-card";
import { TASKS } from "@/mocks/tasks";
import { TaskListItem } from "@/features/tasks/components/task-list-item";

export function DashboardView() {
  const { data: projects } = useProjects();
  const { data: activity } = useRecentActivity(6);

  const totalAgents =
    projects?.reduce((sum, project) => sum + project.activeAgents, 0) ?? 0;
  const pendingApprovals =
    projects?.reduce((sum, project) => sum + project.pendingApprovals, 0) ?? 0;
  const inProgressTasks = TASKS.filter(
    (task) => task.status === "in_progress" || task.status === "review",
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Seus projetos, agentes em execução e o que precisa de você agora."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Projetos"
          value={projects?.length ?? "—"}
          icon={FolderKanban}
          tone="accent"
        />
        <StatCard
          label="Agentes ativos"
          value={totalAgents}
          icon={Bot}
          hint="IAs conectadas nas suas contas"
        />
        <StatCard
          label="Aprovações pendentes"
          value={pendingApprovals}
          icon={ShieldAlert}
          tone={pendingApprovals > 0 ? "warning" : "neutral"}
          hint="Push e comandos pedindo sua decisão"
        />
        <StatCard label="Branches em uso" value={9} icon={GitBranch} />
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Projetos</h2>
          <p className="text-xs text-muted-foreground">
            Sem IA conectada, tudo continua funcionando — editor, terminal e Git.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(projects ?? []).map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Tarefas em andamento</h2>
            <span className="text-xs text-muted-foreground">
              responsável humano + IA quando aplicável
            </span>
          </div>
          <div className="space-y-2">
            {inProgressTasks.map((task) => (
              <TaskListItem key={task.id} task={task} />
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Atividade recente</h2>
            <span className="text-xs text-muted-foreground">
              auditoria com o ator completo
            </span>
          </div>
          <ActivityFeed events={activity ?? []} />
        </section>
      </div>

      <Card>
        <CardContent className="pt-4">
          <CardTitle>Princípio fundamental</CardTitle>
          <CardDescription className="mt-1 max-w-2xl">
            A PrivateDev continua funcionando perfeitamente mesmo que nenhum
            colaborador conecte uma IA. Salvar não é publicar: commit não é
            push, push não é aprovação para produção.
          </CardDescription>
        </CardContent>
      </Card>
    </div>
  );
}
