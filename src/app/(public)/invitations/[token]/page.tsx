import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { InviteAcceptForm } from "@/features/auth/components/invite-form";

export const metadata: Metadata = { title: "Aceitar convite" };

/**
 * Jornada real do convite (Fase 2): a prévia vem da API pelo token (o
 * banco guarda apenas o hash) e o aceite exige conta autenticada com o
 * e-mail convidado.
 */
export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <AuthCard
      title="Aceitar convite"
      description="Você foi convidado para colaborar em uma organização da PrivateDev."
    >
      <InviteAcceptForm token={token} />
    </AuthCard>
  );
}
