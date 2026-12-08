"use client";

import { ListChecks, ShieldAlert } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { ListSkeleton } from "@/components/feedback/list-skeleton";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { ActivityFeed } from "@/features/activity/components/activity-feed";
import { useOrgAudit } from "@/features/activity/api/use-activity";
import {
  DashboardStats,
  ProjectsSection,
} from "@/features/projects/components/dashboard-sections";
import { useMyOrganizations, useProjects } from "@/features/projects/api/use-projects";

/**
 * Colunas do dashboard (Fase 2): atividade lida da auditoria real da
 * organização. O quadro de tarefas chega na Fase 7 (colaboração) —
 * até lá, estado vazio honesto no lugar de dados de demonstração.
 */
function DashboardColumns({ orgId }: { orgId?: string | undefined }) {
  const { data: activity, isLoading, isError } = useOrgAudit(orgId, 6);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Tarefas em andamento</h2>
          <span className="text-xs text-muted-foreground">Fase 7</span>
        </div>
        <EmptyState
          icon={ListChecks}
          title="Tarefas chegam na Fase 7"
          description="O quadro com atribuição a humanos e IAs entra com a colaboração (seção 7 do plano). Projetos e equipe já são reais."
        />
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Atividade recente</h2>
          <span className="text-xs text-muted-foreground">
            auditoria real da organização
          </span>
        </div>
        {isLoading ? <ListSkeleton rows={3} /> : null}
        {isError ? (
          <EmptyState
            icon={ShieldAlert}
            title="Não foi possível carregar"
            description="Erro ao buscar a auditoria da organização. Verifique a sessão e tente novamente."
          />
        ) : null}
        {!isLoading && !isError ? <ActivityFeed events={activity ?? []} /> : null}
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
  const { data: organizations } = useMyOrganizations();
  const orgId = organizations?.[0]?.id;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Seus projetos, agentes em execução e o que precisa de você agora."
      />
      <DashboardStats projects={projects} isLoading={isLoading} />
      <ProjectsSection />
      <DashboardColumns orgId={orgId} />
      <PrincipleCard />
    </div>
  );
}
