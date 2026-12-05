import { WorkspacesView } from "@/features/workspaces/components/workspaces-view";

export default async function WorkspacesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <WorkspacesView projectId={id} />;
}
