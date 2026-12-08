"use client";

import { FolderPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/feedback/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateProject, useMyOrganizations } from "@/features/projects/api/use-projects";
import { FuturePathCards } from "@/features/projects/components/future-path-cards";

/** Deriva o slug do nome: minúsculas, números e hífens (padrão do plano). */
function suggestSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function CreateProjectForm() {
  const router = useRouter();
  const { data: organizations } = useMyOrganizations();
  const createProject = useCreateProject();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [orgId, setOrgId] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  const handleName = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(suggestSlug(value));
  };

  const handleCreate = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      toast.error("Informe um nome com ao menos 2 caracteres.");
      return;
    }
    if (!orgId) {
      toast.error("Escolha a organização do projeto.");
      return;
    }
    try {
      const project = await createProject.mutateAsync({
        orgId,
        name: trimmed,
        slug: slug.trim() || suggestSlug(trimmed),
        description: description.trim() || undefined,
        defaultBranch: "main",
      });
      toast.success(`Projeto "${project.name}" criado.`);
      router.push(`/projects/${project.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erro ao criar projeto.");
    }
  };

  return (
    <Card className="border-accent/40">
      <CardContent className="space-y-4 pt-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
          <FolderPlus className="h-4.5 w-4.5" aria-hidden />
        </span>
        <div>
          <CardTitle>Template vazio</CardTitle>
          <CardDescription className="mt-1">
            Projeto real no banco com branch principal padrão.
          </CardDescription>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-org">Organização</Label>
          <Select value={orgId} onValueChange={setOrgId}>
            <SelectTrigger id="new-org">
              <SelectValue placeholder="Escolha a organização" />
            </SelectTrigger>
            <SelectContent>
              {(organizations ?? []).map((organization) => (
                <SelectItem key={organization.id} value={organization.id}>
                  {organization.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="proj-name">Nome do projeto</Label>
          <Input
            id="proj-name"
            placeholder="Meu projeto"
            value={name}
            onChange={(event) => handleName(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="proj-slug">Identificador</Label>
          <Input
            id="proj-slug"
            placeholder="meu-projeto"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value.toLowerCase());
            }}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="proj-desc">Descrição</Label>
          <Input
            id="proj-desc"
            placeholder="Para que serve o projeto"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <Button
          size="sm"
          className="w-full"
          disabled={createProject.isPending}
          onClick={handleCreate}
        >
          {createProject.isPending ? "Criando..." : "Criar projeto"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function NewProjectView() {
  const router = useRouter();
  const { data: organizations, isLoading } = useMyOrganizations();

  if (!isLoading && (organizations ?? []).length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Novo projeto"
          description="Antes do primeiro projeto, funde a organização que vai abrigá-lo."
        />
        <EmptyState
          icon={FolderPlus}
          title="Nenhuma organização ainda"
          description="A organização define o isolamento de projetos, membros e auditoria."
          action={
            <Button size="sm" onClick={() => router.push("/settings/organization")}>
              Criar organização
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Novo projeto"
        description="Na Fase 2 o caminho real é o template vazio; importação do GitHub e zip chegam com as Fases 3 e 4."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <FuturePathCards />
        <CreateProjectForm />
      </div>
      <p className="text-xs text-muted-foreground">
        Depois de criar: provisionamento do workspace, branch própria e
        contêiner isolado chegam na Fase 3.
      </p>
    </div>
  );
}
