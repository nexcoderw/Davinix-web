export interface Genre {
  id: string;
  name: string;
  slug: string;
}

export interface CatalogTitle {
  id: string;
  title: string;
  slug: string;
  synopsis: string;
  contentType: "movie" | "series";
  sourceType: "original" | "creator";
  creatorName: string;
  creatorProfileId: string | null;
  releaseDate: string | null;
  durationSeconds: number | null;
  ageRating: string;
  posterUrl: string;
  backdropUrl: string;
  trailerUrl: string;
  isFeatured: boolean;
  isInteractive: boolean;
  accessType: "free" | "premium";
  isPlayable: boolean;
  genres: Genre[];
}

export interface ExploreCatalog {
  genres: Genre[];
  featured: CatalogTitle[];
  recommended: CatalogTitle[];
  recent: CatalogTitle[];
  stories: CatalogTitle[];
}

export interface DiscoveryCatalog {
  genres: Genre[];
  featured: CatalogTitle | null;
  trending: CatalogTitle[];
  recent: CatalogTitle[];
}

export interface StoryCharacter {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  role: string;
}

export interface InteractiveStory {
  id: string;
  movieId: string;
  title: string;
  description: string;
  version: number;
  estimatedDurationMinutes: number | null;
  characters: StoryCharacter[];
}

export interface StoryChoice {
  id: string;
  text: string;
  ordering: number;
}

export interface StoryDecision {
  id: string;
  prompt: string;
  timeLimitSeconds: number | null;
  choices: StoryChoice[];
}

export interface StoryScene {
  id: string;
  title: string;
  description: string;
  sceneType: string;
  isEnding: boolean;
  endingTitle: string;
  endingDescription: string;
  decision: StoryDecision | null;
  playbackUrl: string;
  previewMode: boolean;
}

export interface InteractiveSession {
  id: string;
  storyId: string;
  status: "setup" | "active" | "completed";
  currentScene: StoryScene | null;
}

export interface HomeCatalog {
  featured: CatalogTitle | null;
  trending: CatalogTitle[];
  recent: CatalogTitle[];
}

export interface CatalogEpisode {
  id: string;
  number: number;
  title: string;
  description: string;
  durationSeconds: number;
  thumbnailUrl: string;
}

export interface CatalogSeason {
  id: string;
  number: number;
  title: string;
  description: string;
  episodes: CatalogEpisode[];
}
