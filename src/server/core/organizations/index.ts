/**
 * Domínio de organizações (Fase 1). O barrel é a fachada pública: o resto
 * do código importa só por aqui (plano, seção 12).
 */
export type {
  CreatedInvitation,
  InvitationEntity,
  MembershipEntity,
  OrganizationEntity,
} from "@/server/core/organizations/entity";
export type {
  InvitationRepository,
  MembershipRepository,
  OrganizationRepository,
} from "@/server/core/organizations/ports";
export { createOrganization } from "@/server/core/organizations/use-cases/create-organization";
export { inviteMember } from "@/server/core/organizations/use-cases/invite-member";
export { listMembers } from "@/server/core/organizations/use-cases/list-members";
export { removeMember } from "@/server/core/organizations/use-cases/remove-member";
export { updateMemberRole } from "@/server/core/organizations/use-cases/update-member-role";
