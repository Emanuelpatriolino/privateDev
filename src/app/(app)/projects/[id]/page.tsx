import { ProjectOverviewView } from "@/features/projects/components/project-overview-view";

export default async function ProjectOverviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectOverviewView projectId={id} />;
}
