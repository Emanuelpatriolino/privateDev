import { IntegrationsView } from "@/features/integrations/components/integrations-view";

export default async function IntegrationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <IntegrationsView projectId={id} />;
}
