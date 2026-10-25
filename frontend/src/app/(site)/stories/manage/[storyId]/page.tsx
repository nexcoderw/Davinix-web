import { StoryEditor } from "@/components/writing/StoryEditor";
import { getGenres } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function ManageStoryPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  const genres = await getGenres();
  return (
    <main className="story-editor-page">
      <StoryEditor storyId={storyId} genres={genres} />
    </main>
  );
}
