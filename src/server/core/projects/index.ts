/** Fachada do domínio de projetos (plano, seção 12). */
export type { ProjectEntity } from "@/server/core/projects/entity";
export type { ProjectRepository } from "@/server/core/projects/ports";
export { createProject } from "@/server/core/projects/use-cases/create-project";
export { getProject, listProjects } from "@/server/core/projects/use-cases/list-projects";
