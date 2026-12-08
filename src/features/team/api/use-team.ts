"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api/api-client";
import type {
  InvitationCreatedDto,
  InvitationDto,
  MembershipDto,
} from "@/shared/contracts/organization";
import type { Member, Role } from "@/shared/types/core";

/** Mapeia a membership da API para o ator completo usado na UI. */
function toMember(dto: MembershipDto): Member {
  return {
    id: dto.id,
    actor: { id: dto.userId, kind: "human", name: dto.userName },
    email: dto.userEmail,
    role: dto.role,
    joinedAt: dto.createdAt,
  };
}

export function useMembers(orgId?: string) {
  return useQuery({
    queryKey: ["members", orgId],
    queryFn: async (): Promise<Member[]> => {
      const dtos = await api.get<MembershipDto[]>(
        `/api/v1/organizations/${orgId}/members`,
      );
      return dtos.map(toMember);
    },
    enabled: Boolean(orgId),
  });
}

export interface InviteValues {
  email: string;
  role: Exclude<Role, "owner">;
}

export function useInviteMember(orgId: string | undefined) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (values: InviteValues) => {
      if (!orgId) throw new Error("Organização não resolvida.");
      return api.post<InvitationCreatedDto>(
        `/api/v1/organizations/${orgId}/invitations`,
        { ...values, orgId, expiresInDays: 7 },
      );
    },
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["members", orgId] });
      void client.invalidateQueries({ queryKey: ["invitations", orgId] });
    },
  });
}

/** Convites pendentes da organização (painel da equipe, Fase 2). */
export function usePendingInvitations(orgId: string | undefined) {
  return useQuery({
    queryKey: ["invitations", orgId],
    queryFn: async (): Promise<InvitationDto[]> =>
      api.get<InvitationDto[]>(
        `/api/v1/organizations/${orgId as string}/invitations`,
      ),
    enabled: Boolean(orgId),
  });
}

export function useRevokeInvitation(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) =>
      api.delete<{ revoked: boolean }>(
        `/api/v1/organizations/${orgId}/invitations/${invitationId}`,
      ),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["invitations", orgId] });
    },
  });
}

export function useUpdateMemberRole(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { membershipId: string; role: Role }) =>
      api.patch<MembershipDto>(
        `/api/v1/organizations/${orgId}/members/${input.membershipId}`,
        { ...input, orgId },
      ),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["members", orgId] });
    },
  });
}
export function useRemoveMember(orgId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (membershipId: string) =>
      api.delete<{ removed: boolean }>(
        `/api/v1/organizations/${orgId}/members/${membershipId}`,
      ),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["members", orgId] });
    },
  });
}
