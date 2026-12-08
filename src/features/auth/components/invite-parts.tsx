"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api/api-client";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/shared/permissions/matrix";
import type { AcceptInvitationOutput, InvitationPreviewDto } from "@/shared/contracts/organization";
import type { Role } from "@/shared/types/core";

interface AcceptValues {
  name: string;
  password: string;
}

/** Resumo do convite (e-mail, papel e organização) exibido antes do aceite. */
export function InvitationSummary({ data }: { data: InvitationPreviewDto }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/50 p-3 text-sm">
      <span className="text-muted-foreground">Convite para</span>
      <span className="font-medium">{data.email ?? ""}</span>
      <Badge variant="accent">{ROLE_LABELS[(data.role ?? "viewer") as Role]}</Badge>
      <span className="text-muted-foreground">em</span>
      <span className="font-medium">{data.organizationName ?? ""}</span>
    </div>
  );
}

/** Cria a conta com o e-mail convidado e aceita o convite na sequência. */
export function RegisterAndAcceptForm({
  token,
  email,
}: {
  token: string;
  email: string;
}) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AcceptValues>({ defaultValues: { name: "", password: "" } });

  const accept = useMutation({
    mutationFn: () =>
      api.post<AcceptInvitationOutput>("/api/v1/invitations/accept", { token }),
  });

  const onSubmit = handleSubmit(async (values) => {
    const signUp = await authClient.signUp.email({
      name: values.name,
      email,
      password: values.password,
    });
    if (signUp.error) {
      toast.error(signUp.error.message ?? "Não foi possível criar a conta.");
      return;
    }
    try {
      const result = await accept.mutateAsync();
      toast.success(`Você entrou em ${result.organizationName}.`);
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao aceitar o convite.");
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-1.5">
        <Label htmlFor="invite-name">Seu nome</Label>
        <Input id="invite-name" {...register("name", { required: true, minLength: 2 })} />
        {errors.name ? <p className="text-xs text-danger">Informe seu nome</p> : null}
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="invite-password">Crie uma senha</Label>
        <Input
          id="invite-password"
          type="password"
          autoComplete="new-password"
          {...register("password", { required: true, minLength: 8 })}
        />
        {errors.password ? (
          <p className="text-xs text-danger">Mínimo de 8 caracteres</p>
        ) : null}
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting || accept.isPending}>
        {isSubmitting || accept.isPending ? "Aceitando..." : "Criar conta e aceitar convite"}
      </Button>
    </form>
  );
}

/** Aceite direto quando já há sessão com o e-mail convidado. */
export function AuthenticatedAccept({
  token,
  disabled,
  onJoined,
}: {
  token: string;
  disabled: boolean;
  onJoined: (result: AcceptInvitationOutput) => void;
}) {
  const accept = useMutation({
    mutationFn: () =>
      api.post<AcceptInvitationOutput>("/api/v1/invitations/accept", { token }),
    onSuccess: onJoined,
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Erro ao aceitar o convite.");
    },
  });

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Sessão ativa. Aceitar vincula esta conta ao convite — o e-mail precisa
        ser o mesmo convidado.
      </p>
      <Button
        type="button"
        className="w-full"
        disabled={disabled || accept.isPending}
        onClick={() => accept.mutate()}
      >
        {accept.isPending ? "Aceitando..." : "Aceitar convite"}
      </Button>
    </div>
  );
}
