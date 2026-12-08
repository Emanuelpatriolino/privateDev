"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ListSkeleton } from "@/components/feedback/list-skeleton";
import {
  AuthenticatedAccept,
  InvitationSummary,
  RegisterAndAcceptForm,
} from "@/features/auth/components/invite-parts";
import { useSession } from "@/features/auth/api/use-session";
import { api } from "@/lib/api/api-client";
import { ROLE_LABELS } from "@/shared/permissions/matrix";
import type { AcceptInvitationOutput, InvitationPreviewDto } from "@/shared/contracts/organization";
import type { Role } from "@/shared/types/core";

function InvalidInviteBanner({ data }: { data: InvitationPreviewDto | undefined }) {
  return (
    <div className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
      {data?.reason ??
        "Convite inválido ou expirado. Peça um novo convite ao proprietário da organização."}
    </div>
  );
}

function JoinedNotice({ joined }: { joined: AcceptInvitationOutput }) {
  return (
    <p className="text-sm text-success">
      Convite aceito — você entrou em {joined.organizationName} como{" "}
      {ROLE_LABELS[joined.role as Role]}.
    </p>
  );
}

/**
 * Jornada real do convite (Fase 2): prévia pública pelo token, criação de
 * conta com o e-mail convidado e aceite autenticado — o papel vem do
 * convite e a entrada fica registrada na auditoria da organização.
 */
export function InviteAcceptForm({ token }: { token: string }) {
  const router = useRouter();
  const session = useSession();
  const [joined, setJoined] = useState<AcceptInvitationOutput | null>(null);

  const preview = useQuery({
    queryKey: ["invitation", token],
    queryFn: () => api.get<InvitationPreviewDto>(`/api/v1/invitations/${token}`),
    retry: false,
  });

  const acceptDirect = useMutation({
    mutationFn: () =>
      api.post<AcceptInvitationOutput>("/api/v1/invitations/accept", { token }),
    onSuccess: (result) => {
      setJoined(result);
      toast.success(`Você entrou em ${result.organizationName}.`);
      router.push("/dashboard");
      router.refresh();
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Erro ao aceitar o convite.");
    },
  });

  if (preview.isLoading) {
    return <ListSkeleton rows={2} />;
  }

  const data = preview.data;
  if (preview.isError || !data || !data.valid) {
    return <InvalidInviteBanner data={data} />;
  }
  if (joined) {
    return <JoinedNotice joined={joined} />;
  }

  return (
    <div className="space-y-4">
      <InvitationSummary data={data} />
      {session.status === "authenticated" ? (
        <AuthenticatedAccept
          token={token}
          disabled={session.email !== (data.email ?? "")}
          onJoined={(result) => {
            setJoined(result);
            router.push("/dashboard");
            router.refresh();
          }}
        />
      ) : (
        <RegisterAndAcceptForm token={token} email={data.email ?? ""} />
      )}
      {acceptDirect.isError ? (
        <p className="text-xs text-danger">
          {acceptDirect.error instanceof Error
            ? acceptDirect.error.message
            : "Erro ao aceitar o convite."}
        </p>
      ) : null}
    </div>
  );
}
