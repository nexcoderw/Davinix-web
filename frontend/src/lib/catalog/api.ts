import type { CatalogTitle, Genre, HomeCatalog } from "./types";

interface DjangoGenre {
  id: unknown;
  name: unknown;
  slug: unknown;
}

interface DjangoMovie {
  id: unknown;
  title: unknown;
  slug: unknown;
  synopsis: unknown;
  content_type: unknown;
  source_type: unknown;
  creator_name: unknown;
  release_date: unknown;
  duration_seconds: unknown;
  age_rating: unknown;
  poster_url: unknown;
  backdrop_url: unknown;
  is_interactive: unknown;
  is_playable: unknown;
  genres: unknown;
}

interface PaginatedResponse {
  results?: unknown;
}

type Fetcher = typeof fetch;

export class CatalogError extends Error {
  constructor(readonly kind: "offline" | "service") {
    super(
      kind === "offline"
        ? "The catalog is currently unreachable."
        : "The catalog is temporarily unavailable.",
    );
    this.name = "CatalogError";
  }
}

function catalogUrl(path: string): string {
  const base = process.env.DJANGO_API_BASE_URL;
  if (!base) throw new CatalogError("service");
  return `${base.replace(/\/$/u, "")}/${path.replace(/^\//u, "")}`;
}

function stringValue(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function parseGenres(value: unknown): Genre[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const genre = item as DjangoGenre;
    const id = stringValue(genre.id);
    const name = stringValue(genre.name);
    const slug = stringValue(genre.slug);
    return id && name && slug ? [{ id, name, slug }] : [];
  });
}

function parseMovie(value: unknown): CatalogTitle | null {
  if (!value || typeof value !== "object") return null;
  const movie = value as DjangoMovie;
  const id = stringValue(movie.id);
  const title = stringValue(movie.title);
  const slug = stringValue(movie.slug);
  const contentType =
    movie.content_type === "series"
      ? "series"
      : movie.content_type === "movie"
        ? "movie"
        : null;
  const sourceType =
    movie.source_type === "creator"
      ? "creator"
      : movie.source_type === "original"
        ? "original"
        : null;
  if (!id || !title || !slug || !contentType || !sourceType) return null;
  return {
    id,
    title,
    slug,
    synopsis: stringValue(movie.synopsis),
    contentType,
    sourceType,
    creatorName: stringValue(movie.creator_name),
    releaseDate:
      typeof movie.release_date === "string" ? movie.release_date : null,
    durationSeconds:
      typeof movie.duration_seconds === "number"
        ? movie.duration_seconds
        : null,
    ageRating: stringValue(movie.age_rating),
    posterUrl: stringValue(movie.poster_url),
    backdropUrl: stringValue(movie.backdrop_url),
    isInteractive: movie.is_interactive === true,
    isPlayable: movie.is_playable === true,
    genres: parseGenres(movie.genres),
  };
}

async function fetchList(
  path: string,
  fetcher: Fetcher,
): Promise<CatalogTitle[]> {
  let response: Response;
  try {
    response = await fetcher(catalogUrl(path), {
      headers: { accept: "application/json" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8_000),
    });
  } catch (error) {
    if (error instanceof CatalogError) throw error;
    throw new CatalogError("offline");
  }
  if (!response.ok) throw new CatalogError("service");
  let body: PaginatedResponse;
  try {
    body = (await response.json()) as PaginatedResponse;
  } catch {
    throw new CatalogError("service");
  }
  if (!Array.isArray(body.results)) throw new CatalogError("service");
  return body.results
    .map(parseMovie)
    .filter((movie): movie is CatalogTitle => movie !== null);
}

export async function getHomeCatalog(
  fetcher: Fetcher = fetch,
): Promise<HomeCatalog> {
  const [featured, trending, recent] = await Promise.all([
    fetchList("movies/featured/?page_size=1", fetcher),
    fetchList("movies/trending/?page_size=8", fetcher),
    fetchList("movies/recent/?page_size=8", fetcher),
  ]);
  return { featured: featured[0] ?? null, trending, recent };
}
