import { CreateStoryForm } from "@/components/writing/CreateStoryForm";
import { getGenres } from "@/lib/catalog/api";

export const dynamic = "force-dynamic";

export default async function NewStoryPage() {
  const genres = await getGenres();
  return (
    <main className="writing-entry">
      <header>
        <span className="eyebrow">WRITE FOR FREE</span>
        <h1>Create an original story.</h1>
        <p>
          Start with an idea, shape it chapter by chapter, and publish when it
          is ready. Writing and publishing are free—no credits are required.
        </p>
      </header>
      <CreateStoryForm genres={genres} />
    </main>
  );
}
