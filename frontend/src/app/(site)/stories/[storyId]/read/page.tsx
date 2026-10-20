import Link from "next/link";
import { notFound } from "next/navigation";
import { StoryReader } from "@/components/story/StoryReader";
import { CatalogError, getStoryDetail } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function ReadStoryPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const { storyId } = await params;
  try {
    const story = await getStoryDetail(storyId);
    return (
      <main className="reader-page">
        <header className="reader-header">
          <Link href={`/stories/${story.id}`}>← Exit journey</Link>
          <span>{story.title}</span>
        </header>
        <StoryReader story={story} />
      </main>
    );
  } catch (error) {
    if (error instanceof CatalogError && error.kind === "notFound") notFound();
    throw error;
  }
}
