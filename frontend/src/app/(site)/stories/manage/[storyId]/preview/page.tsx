import { StoryPreview } from "@/components/writing/StoryPreview";

export default async function PreviewStoryPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  return (
    <main className="manuscript-page">
      <StoryPreview storyId={storyId} />
    </main>
  );
}
