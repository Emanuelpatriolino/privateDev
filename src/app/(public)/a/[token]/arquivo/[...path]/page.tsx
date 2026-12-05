import { AuthCard } from "@/features/auth/components/auth-card";
import { ReadFileView } from "@/features/read-mode/components/read-file-view";
import { readFile } from "@/features/workspace/api/file-store";
import { DEMO_READ_TOKEN } from "@/shared/constants";

interface ReadFilePageProps {
  params: Promise<{ token: string; path?: string[] }>;
  searchParams: Promise<{ pagina?: string }>;
}

export async function generateMetadata({ params }: ReadFilePageProps) {
  const { path } = await params;
  return { title: `leitura: ${path?.join("/") ?? ""}` };
}

export default async function ReadFilePage({
  params,
  searchParams,
}: ReadFilePageProps) {
  const { token, path } = await params;
  const { pagina } = await searchParams;
  const filePath = (path ?? []).join("/");
  const record = readFile(filePath);

  if (token !== DEMO_READ_TOKEN || !record) {
    return (
      <AuthCard
        title="Arquivo indisponível"
        description={
          token !== DEMO_READ_TOKEN
            ? "Este token de leitura não existe, expirou ou foi revogado."
            : `O arquivo ${filePath || "—"} não existe no workspace vinculado a este link.`
        }
      >
        <p className="text-sm text-muted-foreground">
          Volte ao índice pelo link de leitura válido ou peça um novo link ao
          dono do workspace.
        </p>
      </AuthCard>
    );
  }

  const page = Number.parseInt(pagina ?? "1", 10);

  return (
    <ReadFileView
      token={token}
      path={filePath}
      content={record.content}
      page={Number.isNaN(page) ? 1 : page}
    />
  );
}
