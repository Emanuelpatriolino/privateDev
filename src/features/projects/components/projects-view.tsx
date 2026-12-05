"use client";

import { FolderKanban } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { CardGridSkeleton } from "@/components/feedback/list-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { useProjects } from "@/features/projects/api/use-projects";
import { ProjectCard } from "@/features/projects/components/project-card";
import { Plus } from "lucide-react";

export function ProjectsView() {
  const { data: projects, isLoading, isError } = useProjects();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Projetos"
        description="Cada projeto tem remoto oficial no GitHub, workspaces por participante e memória própria."
        actions={
          <Link href="/projects/new" className={buttonVariants("primary", "sm")}>
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Novo projeto
          </Link>
        }
      />

      {isLoading ? <CardGridSkeleton cards={3} /> : null}
      {isError ? (
        <EmptyState
          icon={FolderKanban}
          title="Não foi possível carregar"
          description="Erro ao buscar os projetos. Tente novamente."
        />
      ) : null}
      {!isLoading && !isError && (projects ?? []).length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Nenhum projeto ainda"
          description="Importe um repositório do GitHub, envie um zip ou comece com um template vazio."
          action={
            <Link href="/projects/new" className={buttonVariants("primary", "sm")}>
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
    </div>
  );
}
