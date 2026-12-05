"use client";

import { ExternalLink, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

import { SyncBadge } from "@/components/common/sync-badge";
import { useProject } from "@/features/projects/api/use-projects";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { PROJECT_NAV } from "@/shared/constants";
import type { Project } from "@/shared/types/core";
import { cn } from "@/shared/utils/cn";

const ProjectTitle = ({ project }: { project?: Project | undefined }) => (
  <div className="space-y-1.5">
    <div className="flex flex-wrap items-center gap-2">
      <h1 className="text-lg font-semibold tracking-tight">
        {project?.name ?? "Projeto"}
      </h1>
      <Badge variant="outline">{project?.language ?? "—"}</Badge>
      <SyncBadge state={project?.syncState ?? "synced"} />
      {project && project.pendingApprovals > 0 ? (
        <PendingBadge count={project.pendingApprovals} />
      ) : null}
    </div>
    <p className="max-w-2xl text-sm text-muted-foreground">
      {project?.description ?? ""}
    </p>
  </div>
);

const PendingBadge = ({ count }: { count: number }) => (
  <Badge variant="warning">
    {count} aprovaç{count > 1 ? "ões" : "ão"} pendente{count > 1 ? "s" : ""}
  </Badge>
);

const ProjectActions = ({ project }: { project?: Project | undefined }) => (
  <div className="flex shrink-0 items-center gap-2">
    <Link href="/workspaces/ws-emanuel" className={buttonVariants("secondary", "sm")}>
      <SquareTerminal className="h-3.5 w-3.5" />
      Abrir IDE
    </Link>
    {project?.remotes[0] ? (
      <a
        href={project.remotes[0].url.replace(".git", "")}
        target="_blank"
        rel="noreferrer"
        className={buttonVariants("ghost", "sm")}
      >
        <ExternalLink className="h-3.5 w-3.5" />
        GitHub
      </a>
    ) : null}
  </div>
);

const ProjectNavLinks = ({ basePath, pathname }: { basePath: string; pathname: string }) => (
  <nav className="mt-4 flex gap-1 overflow-x-auto pb-1" aria-label="Projeto">
    {PROJECT_NAV.map((item) => (
      <NavLink
        key={item.key}
        href={`${basePath}${item.suffix}`}
        label={item.label}
        active={pathname === `${basePath}${item.suffix}`}
      />
    ))}
  </nav>
);

const NavLink = ({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) => (
  <Link
    href={href}
    className={cn(
      "whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
      active
        ? "bg-accent-soft text-accent"
        : "text-muted-foreground hover:bg-surface-2 hover:text-foreground",
    )}
  >
    {label}
  </Link>
);

/** Cabeçalho + navegação interna do projeto, exibidos em todas as telas de projeto. */
export function ProjectHeader() {
  const params = useParams<{ id: string }>();
  const pathname = usePathname();
  const { data: project } = useProject(params.id);

  return (
    <div className="border-b border-border pb-1">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <ProjectTitle project={project} />
        <ProjectActions project={project} />
      </div>
      <ProjectNavLinks basePath={`/projects/${params.id}`} pathname={pathname} />
    </div>
  );
}
