"use client";

import { CloudUpload, FolderGit2, type LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";

/** Cartões dos caminhos que chegam nas Fases 3 e 4 (importação/zip). */
export function FuturePathCards() {
  const paths: { icon: LucideIcon; title: string; description: string }[] = [
    {
      icon: FolderGit2,
      title: "Importar do GitHub",
      description:
        "GitHub App, seleção de repositórios e clone — Fase 4 (Terminal e Git).",
    },
    {
      icon: CloudUpload,
      title: "Enviar zip",
      description: "Proteções contra zip-slip e zip bomb — Fase 3 (provisionamento).",
    },
  ];

  return (
    <>
      {paths.map((path) => (
        <Card key={path.title} className="border-border/60 opacity-80">
          <CardContent className="space-y-4 pt-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <path.icon className="h-4.5 w-4.5" aria-hidden />
            </span>
            <div>
              <CardTitle>{path.title}</CardTitle>
              <CardDescription className="mt-1">{path.description}</CardDescription>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
}
