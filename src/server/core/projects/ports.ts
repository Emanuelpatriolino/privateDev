import type { ProjectEntity } from "@/server/core/projects/entity";

/**
 * Porta de projetos. Toda consulta leva orgId: o isolamento entre
 * organizações é aplicado no repositório (seção 9 do plano), nunca
 * confiado ao chamador.
 */
export interface ProjectRepository {
  create(input: {
    orgId: string;
    name: string;
    slug: string;
    description: string;
    defaultBranch: string;
  }): Promise<ProjectEntity>;
  findById(projectId: string): Promise<ProjectEntity | null>;
  /** Sempre filtrado por organização — mesmo para findById. */
  findByIdInOrg(orgId: string, projectId: string): Promise<ProjectEntity | null>;
  findBySlugInOrg(orgId: string, slug: string): Promise<ProjectEntity | null>;
  listByOrg(orgId: string): Promise<ProjectEntity[]>;
}
