export interface TextChapter {
  id: string;
  title: string;
  content: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface TextStory {
  id: string;
  title: string;
  synopsis: string;
  coverUrl: string;
  genreId: string | null;
  genreName: string;
  ownerName: string;
  ownerProfileId: string | null;
  ownerUserId: string | null;
  status: "draft" | "published" | "archived";
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  chapters: TextChapter[];
}

export interface StoryDraftInput {
  title: string;
  synopsis: string;
  coverUrl: string;
  genreId: string | null;
}

export interface FieldErrors {
  [field: string]: string[];
}
