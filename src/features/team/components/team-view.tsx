"use client";

import { Minus, Users2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { ListSkeleton } from "@/components/feedback/list-skeleton";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TD, TH, TR } from "@/components/ui/table";
import { InviteDialog } from "@/features/team/components/invite-dialog";
import { PermissionsMatrix } from "@/features/team/components/permissions-matrix";
import { PendingInvitations } from "@/features/team/components/invitations-table";
import { useMembers, useRemoveMember, useUpdateMemberRole } from "@/features/team/api/use-team";
import { ROLE_BADGE_VARIANT } from "@/shared/constants";
import { ROLE_LABELS } from "@/shared/permissions/matrix";
import type { Member, Role } from "@/shared/types/core";
import { formatDate } from "@/shared/utils/format";

const ROLES: Role[] = ["owner", "admin", "developer", "reviewer", "viewer"];

function MemberRow({ member, orgId }: { member: Member; orgId: string }) {
  const updateRole = useUpdateMemberRole(orgId);
  const removeMember = useRemoveMember(orgId);
  const [confirming, setConfirming] = useState(false);

  const handleRole = async (role: Role) => {
    try {
      await updateRole.mutateAsync({ membershipId: member.id, role });
      toast.success(`${member.actor.name} agora é ${ROLE_LABELS[role]}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao trocar papel.");
    }
  };

  const handleRemove = async () => {
    try {
      await removeMember.mutateAsync(member.id);
      toast.success(`${member.actor.name} saiu da organização.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao remover.");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <TR key={member.id}>
      <TD>
        <ActorChip actor={member.actor} size="sm" />
      </TD>
      <TD className="text-xs text-muted-foreground">{member.email}</TD>
      <TD>
        {member.role === "owner" ? (
          <Badge variant={ROLE_BADGE_VARIANT[member.role]}>{ROLE_LABELS[member.role]}</Badge>
        ) : (
          <Select
            value={member.role}
            onValueChange={(value) => void handleRole(value as Role)}
          >
            <SelectTrigger className="h-8 w-36 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {ROLE_LABELS[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </TD>
      <TD className="text-xs text-muted-foreground">{formatDate(member.joinedAt)}</TD>
      <TD>
        {member.role === "owner" ? (
          <span className="text-[10px] text-muted-foreground">fundador</span>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="text-danger"
            onClick={() => setConfirming(true)}
          >
            Remover
          </Button>
        )}
      </TD>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Remover ${member.actor.name}?`}
        description="O acesso à organização e aos projetos termina imediatamente. A ação fica registrada na auditoria."
        confirmLabel="Remover"
        variant="danger"
        onConfirm={handleRemove}
      />
    </TR>
  );
}

/** Equipe real da organização (Fase 2): membros, papéis e convites na API. */
export function TeamView({ orgId }: { orgId: string }) {
  const { data: members, isLoading, isError } = useMembers(orgId);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Equipe"
        description="Cada participante tem identidade, papel e permissões próprias. IAs agem por delegação, nunca com privilégios acima da pessoa que as autorizou."
        actions={<InviteDialog orgId={orgId} />}
      />

      {isLoading ? <ListSkeleton rows={4} /> : null}

      {isError ? (
        <EmptyState
          icon={Users2}
          title="Não foi possível carregar"
          description="Erro ao buscar os membros da organização. Verifique a sessão e tente novamente."
        />
      ) : null}

      {!isLoading && !isError && (members ?? []).length === 0 ? (
        <EmptyState
          icon={Users2}
          title="Nenhum membro ainda"
          description="Convide a primeira pessoa — o link de aceitação expira em 7 dias."
        />
      ) : null}

      {!isLoading && members && members.length > 0 ? (
        <Table>
          <thead>
            <tr>
              <TH>Membro</TH>
              <TH>E-mail</TH>
              <TH>Papel</TH>
              <TH>Desde</TH>
              <TH aria-label="Ações" />
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <MemberRow key={member.id} member={member} orgId={orgId} />
            ))}
          </tbody>
        </Table>
      ) : null}

      <PendingInvitations orgId={orgId} />

      <PermissionsMatrix />

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Minus className="h-3 w-3" aria-hidden />
        Nenhuma IA recebe privilégios superiores aos da identidade que a
        autorizou — e merge em branch protegida é sempre humano.
      </p>
    </div>
  );
}
