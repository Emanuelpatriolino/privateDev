import { readFile } from "@/features/workspace/api/file-store";

interface RawPageProps {
  params: Promise<{ path?: string[] }>;
}

export async function generateMetadata({ params }: RawPageProps) {
  const { path } = await params;
  return { title: `raw: ${path?.join("/") ?? ""}` };
}

export default async function AgentRawPage({ params }: RawPageProps) {
  const { path } = await params;
  const filePath = (path ?? []).join("/");
  const record = readFile(filePath);

  return (
    <div className="space-y-3">
      <h1 className="font-mono text-sm">{filePath}</h1>
      {record ? (
        <pre className="overflow-auto rounded-lg border border-border bg-surface p-4 font-mono text-xs">
          {record.content}
        </pre>
      ) : (
        <p className="text-sm text-muted-foreground">
          Arquivo não encontrado: {filePath || "—"}
        </p>
      )}
    </div>
  );
}
