"use client";

import { CloudUpload, FolderGit2, FolderPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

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

export function NewProjectView() {
  const router = useRouter();

  const createDemo = (origin: string) => {
    toast.success(
      `Projeto criado via ${origin} (simulação — backend chega na Fase 1)`,
    );
    router.push("/projects/proj-youlinkup");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Novo projeto"
        description="Três caminhos: repositório do GitHub (seletor da instalação do App), zip com proteções contra zip-slip e zip bomb, ou template vazio."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="border-accent/40">
          <CardContent className="space-y-4 pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <FolderGit2 className="h-4.5 w-4.5" aria-hidden />
            </span>
            <div>
              <CardTitle>Importar do GitHub</CardTitle>
              <CardDescription className="mt-1">
                Escolha entre os repositórios acessíveis pela instalação do
                GitHub App.
              </CardDescription>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="gh-repo">Repositório</Label>
              <Input
                id="gh-repo"
                placeholder="devcoletiva/meu-projeto"
                defaultValue="devcoletiva/youlinkup"
              />
            </div>
            <Button size="sm" className="w-full" onClick={() => createDemo("GitHub")}>
              Importar e provisionar
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <CloudUpload className="h-4.5 w-4.5" aria-hidden />
            </span>
            <div>
              <CardTitle>Enviar zip</CardTitle>
              <CardDescription className="mt-1">
                Caminhos normalizados, symlinks rejeitados e limite de tamanho.
              </CardDescription>
            </div>
            <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
              Arraste o arquivo aqui (desabilitado nesta fase)
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="w-full"
              onClick={() => createDemo("zip")}
            >
              Continuar com zip
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <FolderPlus className="h-4.5 w-4.5" aria-hidden />
            </span>
            <div>
              <CardTitle>Template vazio</CardTitle>
              <CardDescription className="mt-1">
                git init local. Publicar no GitHub fica opcional depois.
              </CardDescription>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proj-name">Nome do projeto</Label>
              <Input id="proj-name" placeholder="Meu projeto" />
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="w-full"
              onClick={() => createDemo("template")}
            >
              Criar vazio
            </Button>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">
        Depois de criar: clone no provisionamento, branch própria por
        workspace, contêiner isolado e terminal prontos na Fase 3.
      </p>
    </div>
  );
}
