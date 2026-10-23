import type {
  CatalogTitle,
  CatalogEpisode,
  CatalogSeason,
  DiscoveryCatalog,
  ExploreCatalog,
  Genre,
  HomeCatalog,
  InteractiveStory,
  StoryCharacter,
} from "./types";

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
  creator_profile_id: unknown;
  release_date: unknown;
  duration_seconds: unknown;
  age_rating: unknown;
  poster_url: unknown;
  backdrop_url: unknown;
  trailer_url: unknown;
  is_featured: unknown;
  is_interactive: unknown;
  access_type: unknown;
  is_playable: unknown;
  genres: unknown;
}

interface PaginatedResponse {
  results?: unknown;
}

type Fetcher = typeof fetch;

export class CatalogError extends Error {
  constructor(readonly kind: "offline" | "service" | "notFound") {
    super(
      kind === "offline"
        ? "The catalog is currently unreachable."
        : kind === "notFound"
          ? "This title could not be found."
          : "The catalog is temporarily unavailable.",
    );
    this.name = "CatalogError";
  }
}

export function isStableId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu.test(
    value,
  );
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

export function parseMovie(value: unknown): CatalogTitle | null {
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
    creatorProfileId:
      typeof movie.creator_profile_id === "string"
        ? movie.creator_profile_id
        : null,
    releaseDate:
      typeof movie.release_date === "string" ? movie.release_date : null,
    durationSeconds:
      typeof movie.duration_seconds === "number"
        ? movie.duration_seconds
        : null,
    ageRating: stringValue(movie.age_rating),
    posterUrl: stringValue(movie.poster_url),
    backdropUrl: stringValue(movie.backdrop_url),
    trailerUrl: stringValue(movie.trailer_url),
    isFeatured: movie.is_featured === true,
    isInteractive: movie.is_interactive === true,
    accessType: movie.access_type === "premium" ? "premium" : "free",
    isPlayable: movie.is_playable === true,
    genres: parseGenres(movie.genres),
  };
}

async function requestJson(path: string, fetcher: Fetcher): Promise<unknown> {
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
  if (response.status === 404) throw new CatalogError("notFound");
  if (!response.ok) throw new CatalogError("service");
  try {
    return (await response.json()) as unknown;
  } catch {
    throw new CatalogError("service");
  }
}

async function fetchList(
  path: string,
  fetcher: Fetcher,
): Promise<CatalogTitle[]> {
  const body = (await requestJson(path, fetcher)) as PaginatedResponse;
  if (!Array.isArray(body.results)) throw new CatalogError("service");
  return body.results
    .map(parseMovie)
    .filter((movie): movie is CatalogTitle => movie !== null);
}

export async function getGenres(fetcher: Fetcher = fetch): Promise<Genre[]> {
  const body = (await requestJson("genres/", fetcher)) as
    PaginatedResponse | unknown[];
  const values = Array.isArray(body)
    ? body
    : Array.isArray(body.results)
      ? body.results
      : null;
  if (!values) throw new CatalogError("service");
  return parseGenres(values);
}

export async function getExploreCatalog(
  filters: { genre?: string; contentType?: string } = {},
  fetcher: Fetcher = fetch,
): Promise<ExploreCatalog> {
  const query = new URLSearchParams({ page_size: "18" });
  if (filters.genre) query.set("genre", filters.genre);
  if (filters.contentType === "movie" || filters.contentType === "series")
    query.set("content_type", filters.contentType);
  const [genres, featured, recommended, recent, all] = await Promise.all([
    getGenres(fetcher),
    fetchList(`movies/featured/?${query}`, fetcher),
    fetchList(`movies/recommended/?${query}`, fetcher),
    fetchList(`movies/recent/?${query}`, fetcher),
    fetchList(`movies/?${query}`, fetcher),
  ]);
  return {
    genres,
    featured,
    recommended,
    recent,
    stories: all.filter((title) => title.isInteractive),
  };
}

export async function getDiscoveryCatalog(
  contentType: CatalogTitle["contentType"],
  filters: { genre?: string; ordering?: string } = {},
  fetcher: Fetcher = fetch,
): Promise<DiscoveryCatalog> {
  const query = new URLSearchParams({
    page_size: "18",
    content_type: contentType,
  });
  if (filters.genre) query.set("genre", filters.genre);
  if (
    ["-view_count", "-release_date", "title"].includes(filters.ordering ?? "")
  )
    query.set("ordering", filters.ordering ?? "");
  const rankedPath = filters.ordering ? "movies/" : "movies/trending/";
  const [genres, featured, trending, recent] = await Promise.all([
    getGenres(fetcher),
    fetchList(`movies/featured/?${query}`, fetcher),
    fetchList(`${rankedPath}?${query}`, fetcher),
    fetchList(`movies/recent/?${query}`, fetcher),
  ]);
  return {
    genres,
    featured: featured[0] ?? trending[0] ?? recent[0] ?? null,
    trending,
    recent,
  };
}

export async function searchCatalog(
  query: string,
  fetcher: Fetcher = fetch,
): Promise<CatalogTitle[]> {
  const value = query.trim().slice(0, 120);
  if (!value) return [];
  return fetchList(
    `movies/search/?${new URLSearchParams({ q: value })}`,
    fetcher,
  );
}

export async function getMovieDetail(
  id: string,
  fetcher: Fetcher = fetch,
): Promise<CatalogTitle> {
  if (!isStableId(id)) throw new CatalogError("notFound");
  const movie = parseMovie(await requestJson(`movies/${id}/`, fetcher));
  if (!movie) throw new CatalogError("service");
  return movie;
}

function numberValue(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function parseEpisode(value: unknown): CatalogEpisode | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = stringValue(item.id);
  const title = stringValue(item.title);
  if (!id || !title) return null;
  return {
    id,
    number: numberValue(item.number),
    title,
    description: stringValue(item.description),
    durationSeconds: numberValue(item.duration_seconds),
    thumbnailUrl: stringValue(item.thumbnail_url),
  };
}

async function getEpisodes(
  seasonId: string,
  fetcher: Fetcher,
): Promise<CatalogEpisode[]> {
  const body = (await requestJson(`seasons/${seasonId}/episodes/`, fetcher)) as
    PaginatedResponse | unknown[];
  const values = Array.isArray(body) ? body : body.results;
  if (!Array.isArray(values)) throw new CatalogError("service");
  return values
    .map(parseEpisode)
    .filter((episode): episode is CatalogEpisode => episode !== null);
}

export async function getSeriesSeasons(
  movieId: string,
  fetcher: Fetcher = fetch,
): Promise<CatalogSeason[]> {
  if (!isStableId(movieId)) throw new CatalogError("notFound");
  const body = (await requestJson(`series/${movieId}/seasons/`, fetcher)) as
    PaginatedResponse | unknown[];
  const values = Array.isArray(body) ? body : body.results;
  if (!Array.isArray(values)) throw new CatalogError("service");
  const seasons = values.flatMap((value) => {
    if (!value || typeof value !== "object") return [];
    const item = value as Record<string, unknown>;
    const id = stringValue(item.id);
    const title = stringValue(item.title);
    if (!id || !title) return [];
    return [
      {
        id,
        number: numberValue(item.number),
        title,
        description: stringValue(item.description),
        episodes: [] as CatalogEpisode[],
      },
    ];
  });
  return Promise.all(
    seasons.map(async (season) => ({
      ...season,
      episodes: await getEpisodes(season.id, fetcher),
    })),
  );
}

function parseCharacter(value: unknown): StoryCharacter | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = stringValue(item.id);
  const name = stringValue(item.name);
  if (!id || !name) return null;
  return {
    id,
    name,
    description: stringValue(item.description),
    imageUrl: stringValue(item.image_url),
    role: stringValue(item.role),
  };
}

function parseStory(value: unknown): InteractiveStory | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  const id = stringValue(item.id);
  const movieId = stringValue(item.movie_id);
  const title = stringValue(item.title);
  if (!id || !movieId || !title) return null;
  return {
    id,
    movieId,
    title,
    description: stringValue(item.description),
    version: typeof item.version === "number" ? item.version : 1,
    estimatedDurationMinutes:
      typeof item.estimated_duration_minutes === "number"
        ? item.estimated_duration_minutes
        : null,
    characters: Array.isArray(item.characters)
      ? item.characters
          .map(parseCharacter)
          .filter(
            (character): character is StoryCharacter => character !== null,
          )
      : [],
  };
}

export async function getStoryDetail(
  id: string,
  fetcher: Fetcher = fetch,
): Promise<InteractiveStory> {
  if (!isStableId(id)) throw new CatalogError("notFound");
  const story = parseStory(
    await requestJson(`interactive/stories/${id}/`, fetcher),
  );
  if (!story) throw new CatalogError("service");
  return story;
}

export async function getMovieStory(
  movieId: string,
  fetcher: Fetcher = fetch,
): Promise<InteractiveStory | null> {
  if (!isStableId(movieId)) return null;
  try {
    const story = parseStory(
      await requestJson(`movies/${movieId}/interactive/`, fetcher),
    );
    if (!story) throw new CatalogError("service");
    return story;
  } catch (error) {
    if (error instanceof CatalogError && error.kind === "notFound") return null;
    throw error;
  }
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
