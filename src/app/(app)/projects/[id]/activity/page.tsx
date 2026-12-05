import { ActivityView } from "@/features/activity/components/activity-view";

export default async function ActivityPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ActivityView projectId={id} />;
}
