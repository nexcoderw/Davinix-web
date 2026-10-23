import { StudioProjectForm } from "@/components/studio/StudioProjectForm";
import { getGenres } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function NewStudioProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ story?: string }>;
}) {
  const { story } = await searchParams;
  return (
    <StudioProjectForm
      genres={await getGenres()}
      initialStoryId={story ?? ""}
    />
  );
}
