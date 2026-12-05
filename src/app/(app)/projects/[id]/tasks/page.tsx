import { TasksView } from "@/features/tasks/components/tasks-view";

export default async function TasksPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TasksView projectId={id} />;
}
