/** Entidade de projeto (Fase 1): identidade e branch padrão. */
export interface ProjectEntity {
  id: string;
  orgId: string;
  name: string;
  slug: string;
  description: string;
  defaultBranch: string;
  createdAt: Date;
}
