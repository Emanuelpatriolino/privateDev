"use client";

import { MailX, Users2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/feedback/empty-state";
import { ListSkeleton } from "@/components/feedback/list-skeleton";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Table, TD, TH, TR } from "@/components/ui/table";
import {
  usePendingInvitations,
  useRevokeInvitation,
} from "@/features/team/api/use-team";
import { ROLE_BADGE_VARIANT } from "@/shared/constants";
import { ROLE_LABELS } from "@/shared/permissions/matrix";
import type { InvitationDto } from "@/shared/contracts/organization";
import { formatDate, formatRelative } from "@/shared/utils/format";

function InvitationRow({
  invitation,
  orgId,
}: {
  invitation: InvitationDto;
  orgId: string;
}) {
  const revoke = useRevokeInvitation(orgId);
  const [confirming, setConfirming] = useState(false);

  const handleRevoke = async () => {
    try {
      await revoke.mutateAsync(invitation.id);
      toast.success(`Convite de ${invitation.email} revogado.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao revogar.");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <TR key={invitation.id}>
      <TD className="text-xs font-medium">{invitation.email}</TD>
      <TD>
        <Badge variant={ROLE_BADGE_VARIANT[invitation.role]}>
          {ROLE_LABELS[invitation.role]}
        </Badge>
      </TD>
      <TD className="text-xs text-muted-foreground">
        {formatDate(invitation.createdAt)}
      </TD>
      <TD className="text-xs text-muted-foreground">
        {formatRelative(invitation.expiresAt)}
      </TD>
      <TD>
        <Button
          variant="ghost"
          size="sm"
          className="text-danger"
          onClick={() => setConfirming(true)}
        >
          Revogar
        </Button>
      </TD>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Revogar convite de ${invitation.email}?`}
        description="O link de aceite deixa de funcionar no mesmo instante e a revogação fica registrada na auditoria."
        confirmLabel="Revogar"
        variant="danger"
        onConfirm={handleRevoke}
      />
    </TR>
  );
}

/**
 * Convites pendentes da organização (Fase 2): e-mail, papel, expiração
 * e revogação. O token em claro nunca volta na listagem — só na criação.
 */
export function PendingInvitations({ orgId }: { orgId: string }) {
  const { data: invitations, isLoading, isError } = usePendingInvitations(orgId);

  return (
    <Card>
      <CardContent className="pt-4">
        <CardTitle>Convites pendentes</CardTitle>
        <CardDescription className="mt-1 max-w-2xl">
          Quem foi convidado e ainda não aceitou. Expirados podem ser revogados
          e reenviados.
        </CardDescription>

        <div className="mt-4">
          {isLoading ? <ListSkeleton rows={2} /> : null}

          {isError ? (
            <EmptyState
              icon={MailX}
              title="Não foi possível carregar"
              description="Erro ao buscar os convites pendentes. Verifique a sessão e tente novamente."
            />
          ) : null}

          {!isLoading && !isError && (invitations ?? []).length === 0 ? (
            <EmptyState
              icon={Users2}
              title="Nenhum convite pendente"
              description="Use “Convidar” para chamar a próxima pessoa — o link expira em 7 dias."
            />
          ) : null}

          {!isLoading && !isError && (invitations ?? []).length > 0 ? (
            <Table>
              <thead>
                <tr>
                  <TH>E-mail</TH>
                  <TH>Papel</TH>
                  <TH>Convidado em</TH>
                  <TH>Validade</TH>
                  <TH aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {(invitations ?? []).map((invitation) => (
                  <InvitationRow
                    key={invitation.id}
                    invitation={invitation}
                    orgId={orgId}
                  />
                ))}
              </tbody>
            </Table>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
