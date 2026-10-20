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
  releaseDate: string | null;
  durationSeconds: number | null;
  ageRating: string;
  posterUrl: string;
  backdropUrl: string;
  isInteractive: boolean;
  isPlayable: boolean;
  genres: Genre[];
}

export interface HomeCatalog {
  featured: CatalogTitle | null;
  trending: CatalogTitle[];
  recent: CatalogTitle[];
}
