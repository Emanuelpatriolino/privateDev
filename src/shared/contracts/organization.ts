import { z } from "zod";

/**
 * Contratos de organizações e membros (Fase 1, seção 9 do plano).
 * Schemas Zod compartilhados entre core, adaptadores HTTP e testes.
 */

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const organizationDtoSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  createdAt: z.string(),
});

export const membershipDtoSchema = z.object({
  id: z.string().min(1),
  orgId: z.string().min(1),
  userId: z.string().min(1),
  userName: z.string().min(1),
  userEmail: z.string().min(1),
  role: z.enum(["owner", "admin", "developer", "reviewer", "viewer"]),
  createdAt: z.string(),
});

export const createOrganizationInputSchema = z.object({
  name: z.string().min(2, "Nome deve ter ao menos 2 caracteres").max(80),
  slug: z
    .string()
    .min(2, "Identificador deve ter ao menos 2 caracteres")
    .max(60)
    .regex(SLUG_PATTERN, "Use apenas minúsculas, números e hífens"),
});

export const inviteMemberInputSchema = z.object({
  orgId: z.string().min(1),
  email: z.email("Informe um e-mail válido"),
  role: z.enum(["admin", "developer", "reviewer", "viewer"]),
  /** Prazo em dias; padrão 7, máximo 30 (convite expira). */
  expiresInDays: z.number().int().min(1).max(30).optional(),
});

export const updateMemberRoleInputSchema = z.object({
  orgId: z.string().min(1),
  membershipId: z.string().min(1),
  role: z.enum(["owner", "admin", "developer", "reviewer", "viewer"]),
});

export const removeMemberInputSchema = z.object({
  orgId: z.string().min(1),
  membershipId: z.string().min(1),
});

export const listMembersInputSchema = z.object({
  orgId: z.string().min(1),
});

export type OrganizationDto = z.infer<typeof organizationDtoSchema>;
export type MembershipDto = z.infer<typeof membershipDtoSchema>;
export type CreateOrganizationInput = z.infer<typeof createOrganizationInputSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberInputSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleInputSchema>;
export type RemoveMemberInput = z.infer<typeof removeMemberInputSchema>;
export type ListMembersInput = z.infer<typeof listMembersInputSchema>;
