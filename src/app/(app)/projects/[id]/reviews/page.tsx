import { ReviewsView } from "@/features/reviews/components/reviews-view";

export default async function ReviewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReviewsView projectId={id} />;
}
