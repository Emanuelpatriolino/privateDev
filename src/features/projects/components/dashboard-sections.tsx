"use client";

import { Bot, FolderKanban, GitBranch, Plus, ShieldAlert, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { StatCard } from "@/components/common/stat-card";
import { EmptyState } from "@/components/feedback/empty-state";
import { CardGridSkeleton } from "@/components/feedback/list-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { useProjects } from "@/features/projects/api/use-projects";
import { ProjectCard } from "@/features/projects/components/project-card";
import type { Project } from "@/shared/types/core";

interface StatConfig {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "accent" | "warning" | "neutral";
  hint?: string;
}

function statValue(value: number, isLoading: boolean): number | string {
  return isLoading ? "—" : value;
}

function buildStats(
  projects: Project[] | undefined,
  isLoading: boolean,
): StatConfig[] {
  const totalAgents =
    projects?.reduce((sum, project) => sum + project.activeAgents, 0) ?? 0;
  const pendingApprovals =
    projects?.reduce((sum, project) => sum + project.pendingApprovals, 0) ?? 0;
  const projectCount = projects?.length ?? 0;

  return [
    {
      label: "Projetos",
      value: statValue(projectCount, isLoading),
      icon: FolderKanban,
      tone: "accent",
    },
    {
      label: "Agentes ativos",
      value: statValue(totalAgents, isLoading),
      icon: Bot,
      hint: "IAs conectadas nas suas contas",
    },
    {
      label: "Aprovações pendentes",
      value: statValue(pendingApprovals, isLoading),
      icon: ShieldAlert,
      tone: pendingApprovals > 0 ? "warning" : "neutral",
      hint: "Push e comandos pedindo sua decisão",
    },
    {
      label: "Branches em uso",
      value: statValue(projectCount, isLoading),
      icon: GitBranch,
    },
  ];
}

/** Cartões de resumo do dashboard, alimentados pelos projetos reais. */
export function DashboardStats({
  projects,
  isLoading,
}: {
  projects: Project[] | undefined;
  isLoading: boolean;
}) {
  const stats = buildStats(projects, isLoading);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <StatCard
          key={stat.label}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          tone={stat.tone}
          hint={stat.hint}
        />
      ))}
    </div>
  );
}

/** Seção de projetos com estados reais de carregando, erro e vazio. */
export function ProjectsSection() {
  const { data: projects, isLoading, isError } = useProjects();

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Projetos</h2>
        <p className="text-xs text-muted-foreground">
          Sem IA conectada, tudo continua funcionando — editor, terminal e Git.
        </p>
      </div>
      {isLoading ? <CardGridSkeleton cards={3} /> : null}
      {isError ? (
        <EmptyState
          icon={FolderKanban}
          title="Não foi possível carregar"
          description="Erro ao buscar seus projetos na API. Verifique a sessão e tente novamente."
        />
      ) : null}
      {!isLoading && !isError && (projects ?? []).length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Nenhum projeto ainda"
          description="Crie sua organização e o primeiro projeto para começar."
          action={
            <Link href="/projects/new" className={buttonVariants("primary", "sm")}>
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Criar projeto
            </Link>
          }
        />
      ) : null}
      {!isLoading && projects && projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
