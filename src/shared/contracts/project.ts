import { z } from "zod";

/** Contratos de projetos da Fase 1 (seção 9 do plano). */

export const projectDtoSchema = z.object({
  id: z.string().min(1),
  orgId: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string(),
  defaultBranch: z.string().min(1),
  repoUrl: z.string().nullable(),
  createdAt: z.string(),
});

export const createProjectInputSchema = z.object({
  orgId: z.string().min(1),
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(80),
  slug: z
    .string()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas minúsculas, números e hífens"),
  description: z.string().max(400).optional(),
  defaultBranch: z.string().min(1).max(120).optional(),
  /** Repositório oficial do projeto (GitHub) — usado por Git na Fase 4. */
  repoUrl: z.string().max(300).optional(),
});

export const listProjectsInputSchema = z.object({
  orgId: z.string().min(1),
});

export const getProjectInputSchema = z.object({
  projectId: z.string().min(1),
});

export type ProjectDto = z.infer<typeof projectDtoSchema>;
export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;
export type ListProjectsInput = z.infer<typeof listProjectsInputSchema>;
export type GetProjectInput = z.infer<typeof getProjectInputSchema>;
