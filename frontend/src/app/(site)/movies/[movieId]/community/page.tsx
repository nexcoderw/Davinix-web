import { MovieCommunity } from "@/components/platform/MovieCommunity";

export default async function MovieCommunityPage({
  params,
}: {
  params: Promise<{ movieId: string }>;
}) {
  const { movieId } = await params;
  return <MovieCommunity movieId={movieId} />;
}
