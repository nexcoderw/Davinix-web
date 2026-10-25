import { notFound } from "next/navigation";
import { StoryManuscript } from "@/components/writing/StoryManuscript";
import { CatalogError } from "@/lib/catalog/api";
import { getPublicTextStory } from "@/lib/writing/api";

export const dynamic = "force-dynamic";

export default async function ReadTextStoryPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  try {
    return (
      <main className="manuscript-page">
        <StoryManuscript story={await getPublicTextStory(storyId)} />
      </main>
    );
  } catch (error) {
    if (error instanceof CatalogError && error.kind === "notFound") notFound();
    throw error;
  }
}
