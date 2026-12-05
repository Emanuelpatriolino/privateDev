"use client";

import { Check, Minus, UserPlus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ActorChip } from "@/components/common/actor-chip";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Table, TD, TH, TR } from "@/components/ui/table";
import { useMembers } from "@/features/team/api/use-team";
import { ROLE_BADGE_VARIANT } from "@/shared/constants";
import { PERMISSION_MATRIX, ROLE_LABELS, type PermissionKey } from "@/shared/permissions/matrix";
import type { Role } from "@/shared/types/core";
import { formatDate } from "@/shared/utils/format";

const PERMISSION_LABELS: Record<PermissionKey, string> = {
  "project.read": "Ler projeto, arquivos e atividade",
  "workspace.create": "Criar workspace e editar arquivos",
  "git.commit": "Terminal, commit e branches",
  "git.push": "Push de branch não protegida",
  "link.create": "Criar link de acesso ao próprio workspace",
  "review.approve": "Comentar e aprovar revisões",
  "git.merge": "Merge e branches protegidas",
  "team.manage": "Gerir membros, papéis e integrações",
  "settings.manage": "Remotos, credenciais e políticas",
  "project.delete": "Excluir ou transferir projeto",
  "files.write": "Escrever arquivos",
  "terminal.use": "Usar terminal",
};

const ROLES: Role[] = ["owner", "admin", "developer", "reviewer", "viewer"];

function InviteDialog() {
  const [role, setRole] = useState<Role>("developer");

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm">
          <UserPlus className="h-3.5 w-3.5" aria-hidden />
          Convidar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Convidar colaborador</DialogTitle>
          <DialogDescription>
            O convite gera um link com hash e expiração. A pessoa define a
            senha na aceitação.
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="invite-email">E-mail</Label>
            <Input
              id="invite-email"
              type="email"
              placeholder="pessoa@exemplo.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Papel</Label>
            <Select value={role} onValueChange={(value) => setRole(value as Role)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {ROLE_LABELS[item]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button
            size="sm"
            onClick={() =>
              toast.success(`Convite criado para ${ROLE_LABELS[role]} (simulação)`)
            }
          >
            Enviar convite
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TeamView() {
  const { data: members } = useMembers();

  return (
    <div className="space-y-8">
      <PageHeader
        title="Equipe"
        description="Cada participante tem identidade, papel e permissões próprias. IAs agem por delegação, nunca com privilégios acima da pessoa que as autorizou."
        actions={<InviteDialog />}
      />

      <Table>
        <thead>
          <tr>
            <TH>Membro</TH>
            <TH>E-mail</TH>
            <TH>Papel</TH>
            <TH>Desde</TH>
          </tr>
        </thead>
        <tbody>
          {(members ?? []).map((member) => (
            <TR key={member.id}>
              <TD>
                <ActorChip actor={member.actor} size="sm" />
              </TD>
              <TD className="text-xs text-muted-foreground">{member.email}</TD>
              <TD>
                <Badge variant={ROLE_BADGE_VARIANT[member.role]}>
                  {ROLE_LABELS[member.role]}
                </Badge>
              </TD>
              <TD className="text-xs text-muted-foreground">
                {formatDate(member.joinedAt)}
              </TD>
            </TR>
          ))}
        </tbody>
      </Table>

      <Card>
        <CardHeader>
          <CardTitle>Matriz de permissões</CardTitle>
          <CardDescription>
            A permissão efetiva de um agente = papel de quem delegou ∩ escopos
            da concessão ∩ política do workspace.
          </CardDescription>
        </CardHeader>
        <div className="px-4 pb-4">
          <Table>
            <thead>
              <tr>
                <TH>Permissão</TH>
                {ROLES.map((role) => (
                  <TH key={role} className="text-center">
                    {ROLE_LABELS[role]}
                  </TH>
                ))}
              </tr>
            </thead>
            <tbody>
              {(Object.keys(PERMISSION_LABELS) as PermissionKey[]).map(
                (permission) => (
                  <TR key={permission}>
                    <TD className="text-xs">{PERMISSION_LABELS[permission]}</TD>
                    {ROLES.map((role) => {
                      const has = PERMISSION_MATRIX[role].includes(permission);
                      return (
                        <TD key={role} className="text-center">
                          {has ? (
                            <Check className="mx-auto h-4 w-4 text-success" aria-hidden />
                          ) : (
                            <X className="mx-auto h-4 w-4 text-muted-foreground/50" aria-hidden />
                          )}
                        </TD>
                      );
                    })}
                  </TR>
                ),
              )}
            </tbody>
          </Table>
        </div>
      </Card>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Minus className="h-3 w-3" aria-hidden />
        Nenhuma IA recebe privilégios superiores aos da identidade que a
        autorizou — e merge em branch protegida é sempre humano.
      </p>
    </div>
  );
}
