import type { Metadata } from "next";

import { AuthCard } from "@/features/auth/components/auth-card";
import { ReadFileList } from "@/features/read-mode/components/read-file-list";
import { flattenFiles, FILE_TREE } from "@/mocks/files";
import { DEMO_READ_TOKEN } from "@/shared/constants";

export const metadata: Metadata = {
  title: "Arquivos do projeto (leitura por link)",
};

export default async function ReadIndexPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (token !== DEMO_READ_TOKEN) {
    return (
      <AuthCard
        title="Link inválido"
        description="Este token de leitura não existe, expirou ou foi revogado pelo proprietário."
      >
        <p className="text-sm text-muted-foreground">
          Peça ao dono do workspace um novo link de leitura. Ele é sempre
          somente leitura e com validade curta.
        </p>
      </AuthCard>
    );
  }

  const paths = flattenFiles(FILE_TREE)
    .filter((node) => node.type === "file")
    .map((node) => node.path)
    .sort((a, b) => a.localeCompare(b));

  return <ReadFileList token={token} paths={paths} />;
}
