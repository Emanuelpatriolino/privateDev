"use client";

import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { ActivityFeed } from "@/features/activity/components/activity-feed";
import { useRecentActivity } from "@/features/activity/api/use-activity";
import {
  DashboardStats,
  ProjectsSection,
} from "@/features/projects/components/dashboard-sections";
import { useProjects } from "@/features/projects/api/use-projects";
import { TASKS } from "@/mocks/tasks";
import { TaskListItem } from "@/features/tasks/components/task-list-item";

function DemoColumns() {
  const { data: activity } = useRecentActivity(6);
  const inProgressTasks = TASKS.filter(
    (task) => task.status === "in_progress" || task.status === "review",
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Tarefas em andamento</h2>
          <span className="text-xs text-muted-foreground">
            dados de demonstração — API de tarefas chega na Fase 7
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
            dados de demonstração até a Fase 7
          </span>
        </div>
        <ActivityFeed events={activity ?? []} />
      </section>
    </div>
  );
}

function PrincipleCard() {
  return (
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
  );
}

export function DashboardView() {
  const { data: projects, isLoading } = useProjects();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Seus projetos, agentes em execução e o que precisa de você agora."
      />
      <DashboardStats projects={projects} isLoading={isLoading} />
      <ProjectsSection />
      <DemoColumns />
      <PrincipleCard />
    </div>
  );
}
