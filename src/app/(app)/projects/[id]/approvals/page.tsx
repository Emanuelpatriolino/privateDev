import { ApprovalsView } from "@/features/approvals/components/approvals-view";

export default async function ApprovalsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ApprovalsView projectId={id} />;
}
