import { MemoryView } from "@/features/memory/components/memory-view";

export default async function MemoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MemoryView projectId={id} />;
}
