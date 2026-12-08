/**
 * Domínio de organizações (Fase 1 + jornada de convites da Fase 2). O barrel
 * é a fachada pública: o resto do código importa só por aqui (plano, seção 12).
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
export { acceptInvitation } from "@/server/core/organizations/use-cases/accept-invitation";
export { createOrganization } from "@/server/core/organizations/use-cases/create-organization";
export { inviteMember } from "@/server/core/organizations/use-cases/invite-member";
export { listInvitations } from "@/server/core/organizations/use-cases/list-invitations";
export { listMembers } from "@/server/core/organizations/use-cases/list-members";
export { listMyOrganizations } from "@/server/core/organizations/use-cases/list-my-organizations";
export { removeMember } from "@/server/core/organizations/use-cases/remove-member";
export { revokeInvitation } from "@/server/core/organizations/use-cases/revoke-invitation";
export { updateMemberRole } from "@/server/core/organizations/use-cases/update-member-role";
