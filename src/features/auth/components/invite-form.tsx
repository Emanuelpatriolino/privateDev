"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const inviteSchema = z.object({
  name: z.string().min(2, "Informe seu nome"),
  password: z.string().min(8, "Mínimo de 8 caracteres"),
});

type InviteValues = z.infer<typeof inviteSchema>;

export interface InviteAcceptFormProps {
  token: string;
  invitedEmail: string;
  roleLabel: string;
  projectName: string;
  valid: boolean;
}

export function InviteAcceptForm({
  token,
  invitedEmail,
  roleLabel,
  projectName,
  valid,
}: InviteAcceptFormProps) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { name: "", password: "" },
  });

  if (!valid) {
    return (
      <div className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
        Convite inválido ou expirado. Peça um novo convite ao proprietário do
        projeto.
      </div>
    );
  }

  const onSubmit = handleSubmit(async () => {
    toast.success(`Convite aceito — você entrou em ${projectName} (simulação)`);
    router.push("/dashboard");
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/50 p-3 text-sm">
        <span className="text-muted-foreground">Convite para</span>
        <span className="font-medium">{invitedEmail}</span>
        <Badge variant="accent">{roleLabel}</Badge>
        <span className="text-muted-foreground">em</span>
        <span className="font-medium">{projectName}</span>
        <span className="sr-only">token {token}</span>
      </div>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="invite-name">Seu nome</Label>
          <Input id="invite-name" {...register("name")} />
          {errors.name ? (
            <p className="text-xs text-danger">{errors.name.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="invite-password">Crie uma senha</Label>
          <Input
            id="invite-password"
            type="password"
            autoComplete="new-password"
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs text-danger">{errors.password.message}</p>
          ) : null}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Aceitando..." : "Aceitar convite"}
        </Button>
      </form>
    </div>
  );
}
