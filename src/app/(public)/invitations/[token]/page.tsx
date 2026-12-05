import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { InviteAcceptForm } from "@/features/auth/components/invite-form";

export const metadata: Metadata = { title: "Aceitar convite" };

const VALID_TOKEN = "convite-demo";
const INVITE = {
  email: "mila@devcoletiva.dev",
  roleLabel: "Reviewer",
  projectName: "Site Institucional",
};

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const valid = token === VALID_TOKEN;

  return (
    <AuthCard
      title="Aceitar convite"
      description="Você foi convidado para colaborar em um projeto da PrivateDev."
    >
      <InviteAcceptForm
        token={token}
        invitedEmail={INVITE.email}
        roleLabel={INVITE.roleLabel}
        projectName={INVITE.projectName}
        valid={valid}
      />
    </AuthCard>
  );
}
