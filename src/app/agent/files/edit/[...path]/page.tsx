import { AgentEditForm } from "@/features/agent-mode/components/agent-edit-form";

interface EditPageProps {
  params: Promise<{ path?: string[] }>;
}

export async function generateMetadata({ params }: EditPageProps) {
  const { path } = await params;
  return { title: `editar: ${path?.join("/") ?? ""}` };
}

export default async function AgentEditPage({ params }: EditPageProps) {
  const { path } = await params;
  return <AgentEditForm path={(path ?? []).join("/")} />;
}
