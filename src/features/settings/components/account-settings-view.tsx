"use client";

import { KeyRound, LogOut, Plus, Smartphone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Table, TD, TH, TR } from "@/components/ui/table";
import { useSession } from "@/features/auth/api/use-session";
import { API_TOKENS, ACCOUNT_SESSIONS } from "@/mocks/settings";
import { formatDate } from "@/shared/utils/format";

const ProfileCard = () => {
  const { actor, email, role } = useSession();

  return (
    <Card>
      <CardContent className="pt-4">
        <CardTitle>Perfil</CardTitle>
        <CardDescription className="mt-1">
          Papel atual no projeto em foco: {role}.
        </CardDescription>
        <div className="mt-4 grid max-w-xl gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="profile-name">Nome</Label>
            <Input id="profile-name" defaultValue={actor.name} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="profile-email">E-mail</Label>
            <Input id="profile-email" type="email" defaultValue={email} />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button size="sm" onClick={() => toast.success("Perfil salvo (simulação)")}>
          Salvar perfil
        </Button>
      </CardFooter>
    </Card>
  );
};

const SecurityCard = () => {
  const [twoFactor, setTwoFactor] = useState(true);

  return (
    <Card>
      <CardContent className="pt-4">
        <CardTitle>Segurança</CardTitle>
        <div className="mt-4 space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background/50 p-3">
            <div>
              <p className="text-sm font-medium">
                Autenticação em dois fatores
              </p>
              <p className="text-xs text-muted-foreground">
                Exigida para aprovar operações sensíveis pelo celular.
              </p>
            </div>
            <Switch
              checked={twoFactor}
              onCheckedChange={(checked) => {
                setTwoFactor(checked);
                toast.success(checked ? "2FA ativada" : "2FA desativada");
              }}
              aria-label="Autenticação em dois fatores"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              toast.success("Link de redefinição enviado (simulação)")
            }
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden />
            Alterar senha
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

const SessionsTable = () => (
  <div className="space-y-3">
    <h2 className="text-sm font-semibold">Sessões</h2>
    <Table>
      <thead>
        <tr>
          <TH>Dispositivo</TH>
          <TH>Local</TH>
          <TH>Última atividade</TH>
          <TH aria-label="Ações" />
        </tr>
      </thead>
      <tbody>
        {ACCOUNT_SESSIONS.map((session) => (
          <TR key={session.id}>
            <TD className="font-medium">
              <span className="inline-flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
                {session.device}
                {session.current ? (
                  <span className="text-[10px] text-success">esta sessão</span>
                ) : null}
              </span>
            </TD>
            <TD className="text-muted-foreground">{session.location}</TD>
            <TD className="text-muted-foreground">
              {formatDate(session.lastActive)}
            </TD>
            <TD>
              {!session.current ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger"
                  onClick={() => toast.success("Sessão encerrada (simulação)")}
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden />
                  Encerrar
                </Button>
              ) : null}
            </TD>
          </TR>
        ))}
      </tbody>
    </Table>
  </div>
);

const TokensTable = () => {
  const [tokenToRevoke, setTokenToRevoke] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Tokens de API</h2>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => toast.success("Fluxo de criação chega com o backend")}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden />
          Novo token
        </Button>
      </div>
      <Table>
        <thead>
          <tr>
            <TH>Nome</TH>
            <TH>Escopos</TH>
            <TH>Criado</TH>
            <TH>Último uso</TH>
            <TH aria-label="Ações" />
          </tr>
        </thead>
        <tbody>
          {API_TOKENS.map((token) => (
            <TR key={token.id}>
              <TD className="font-medium">{token.name}</TD>
              <TD className="font-mono text-xs text-muted-foreground">
                {token.scopes.join(", ")}
              </TD>
              <TD className="text-muted-foreground">
                {formatDate(token.createdAt)}
              </TD>
              <TD className="text-muted-foreground">
                {formatDate(token.lastUsed)}
              </TD>
              <TD>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger"
                  onClick={() => setTokenToRevoke(token.id)}
                >
                  Revogar
                </Button>
              </TD>
            </TR>
          ))}
        </tbody>
      </Table>

      <ConfirmDialog
        open={tokenToRevoke !== null}
        onOpenChange={() => setTokenToRevoke(null)}
        title="Revogar token de API"
        description="Ferramentas usando este token perdem o acesso imediatamente. A ação não pode ser desfeita."
        confirmLabel="Revogar"
        variant="danger"
        onConfirm={() => {
          setTokenToRevoke(null);
          toast.success("Token revogado (simulação)");
        }}
      />
    </div>
  );
};

export function AccountSettingsView() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Configurações da conta"
        description="Perfil, segurança, sessões e tokens de API — tudo com escopo limitado."
      />
      <ProfileCard />
      <SecurityCard />
      <SessionsTable />
      <TokensTable />
    </div>
  );
}
