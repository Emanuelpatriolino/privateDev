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

const ROLE_VALUES = ["owner", "admin", "developer", "reviewer", "viewer"] as const;

/** Convite pendente do painel da equipe — nunca inclui token nem hash. */
export const invitationDtoSchema = z.object({
  id: z.string().min(1),
  orgId: z.string().min(1),
  email: z.string().min(1),
  role: z.enum(ROLE_VALUES),
  expiresAt: z.string(),
  createdAt: z.string(),
});

export const listInvitationsInputSchema = z.object({
  orgId: z.string().min(1),
});

export const revokeInvitationInputSchema = z.object({
  orgId: z.string().min(1),
  invitationId: z.string().min(1),
});

/** Organização do usuário autenticado, com o papel da membership e tamanho. */
export const myOrganizationDtoSchema = organizationDtoSchema.extend({
  role: z.enum(ROLE_VALUES),
  memberCount: z.number().int().min(0),
});

/** Resposta do convite: o token em claro volta uma única vez na criação. */
export const invitationCreatedDtoSchema = z.object({
  invitationId: z.string().min(1),
  email: z.string().min(1),
  role: z.enum(ROLE_VALUES),
  expiresAt: z.string(),
  token: z.string().min(1),
});

/** Prévia pública do convite (lookup por token de 256 bits, nunca por lista). */
export const invitationPreviewDtoSchema = z.object({
  email: z.string().optional(),
  role: z.enum(ROLE_VALUES).optional(),
  organizationName: z.string().optional(),
  expiresAt: z.string().optional(),
  valid: z.boolean(),
  reason: z.string().optional(),
});

export const acceptInvitationInputSchema = z.object({
  token: z.string().min(16, "Token de convite inválido"),
});

export const acceptInvitationOutputSchema = z.object({
  organizationId: z.string().min(1),
  organizationName: z.string().min(1),
  role: z.enum(ROLE_VALUES),
});

export type OrganizationDto = z.infer<typeof organizationDtoSchema>;
export type MembershipDto = z.infer<typeof membershipDtoSchema>;
export type CreateOrganizationInput = z.infer<typeof createOrganizationInputSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberInputSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleInputSchema>;
export type RemoveMemberInput = z.infer<typeof removeMemberInputSchema>;
export type ListMembersInput = z.infer<typeof listMembersInputSchema>;
export type InvitationDto = z.infer<typeof invitationDtoSchema>;
export type ListInvitationsInput = z.infer<typeof listInvitationsInputSchema>;
export type RevokeInvitationInput = z.infer<typeof revokeInvitationInputSchema>;
export type MyOrganizationDto = z.infer<typeof myOrganizationDtoSchema>;
export type InvitationCreatedDto = z.infer<typeof invitationCreatedDtoSchema>;
export type InvitationPreviewDto = z.infer<typeof invitationPreviewDtoSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationInputSchema>;
export type AcceptInvitationOutput = z.infer<typeof acceptInvitationOutputSchema>;
