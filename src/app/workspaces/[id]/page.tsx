import { IdeWorkspace } from "@/features/workspace/components/ide-workspace";

export const metadata = { title: "IDE — PrivateDev" };

export default async function WorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <IdeWorkspace workspaceId={id} />;
}
