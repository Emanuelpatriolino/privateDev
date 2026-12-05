"use client";

import { Users2 } from "lucide-react";
import { toast } from "sonner";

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
import { Badge } from "@/components/ui/badge";
import { useOrganizations } from "@/features/projects/api/use-projects";

export function OrganizationSettingsView() {
  const { data: orgs } = useOrganizations();
  const org = orgs?.[0];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Organização"
        description="A instância pertence ao dono; multi-tenant de verdade fica para depois, com isolamento reforçado."
      />

      <Card>
        <CardContent className="pt-4">
          <CardTitle>Dados da organização</CardTitle>
          <div className="mt-4 grid max-w-xl gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="org-name">Nome</Label>
              <Input id="org-name" defaultValue={org?.name ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="org-slug">Identificador</Label>
              <Input id="org-slug" defaultValue={org?.slug ?? ""} />
              <p className="text-[11px] text-muted-foreground">
                Usado no escopo de todas as consultas para isolamento entre
                organizações.
              </p>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button size="sm" onClick={() => toast.success("Organização salva (simulação)")}>
            Salvar
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardContent className="flex items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <Users2 className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-medium">{org?.memberCount ?? 4} membros</p>
              <CardDescription>
                Gerencie papéis e convites na aba Equipe de cada projeto.
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline">{org?.plan ?? "—"}</Badge>
        </CardContent>
      </Card>
    </div>
  );
}
