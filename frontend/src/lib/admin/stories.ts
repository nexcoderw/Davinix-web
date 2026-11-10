import { jsonBody, platformRequest } from "@/lib/platform/client";

export type AdminStoryStatus = "draft" | "published" | "archived";
export type AdminStoryAction = "publish" | "unpublish" | "archive" | "delete";

export interface AdminStoryChapter {
  id: string;
  title: string;
  content: string;
  position: number;
}

export interface AdminStory {
  id: string;
  title: string;
  short_description: string;
  synopsis?: string;
  genre_id: string | null;
  genre_name: string;
  author_name: string;
  author_email: string;
  episode_count: number;
  cover_image_url: string;
  status: AdminStoryStatus;
  story_type: string;
  language: string;
  age_rating: string;
  main_characters?: string;
  story_world?: string;
  themes?: string;
  content_warnings?: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  chapters?: AdminStoryChapter[];
}

export interface StoryChoice {
  value: string;
  label: string;
}

export interface AdminStoryOptions {
  genres: { id: string; name: string }[];
  statuses: StoryChoice[];
  story_types: StoryChoice[];
  age_ratings: StoryChoice[];
  image_uploads: {
    enabled: boolean;
    slots: string[];
    detail: string;
  };
}

export interface AdminStoryInput {
  title: string;
  short_description: string;
  synopsis: string;
  genre_id: string | null;
  language: string;
  age_rating: string;
  main_characters: string;
  story_world: string;
  themes: string;
  story_type: string;
  content_warnings: string;
}

export interface AdminStoryPage {
  count: number;
  next: string | null;
  previous: string | null;
  results: AdminStory[];
}

export interface AdminStoryFilters {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  genre?: string;
  storyType?: string;
  ordering?: string;
}

export function listAdminStories(
  filters: AdminStoryFilters,
): Promise<AdminStoryPage> {
  const search = new URLSearchParams();
  if (filters.page) search.set("page", String(filters.page));
  if (filters.pageSize) search.set("page_size", String(filters.pageSize));
  if (filters.search) search.set("search", filters.search);
  if (filters.status) search.set("status", filters.status);
  if (filters.genre) search.set("genre", filters.genre);
  if (filters.storyType) search.set("story_type", filters.storyType);
  if (filters.ordering) search.set("ordering", filters.ordering);
  const query = search.toString();
  return platformRequest<AdminStoryPage>(
    `admin/stories${query ? `?${query}` : ""}`,
  );
}

export function getAdminStoryOptions(): Promise<AdminStoryOptions> {
  return platformRequest<AdminStoryOptions>("admin/stories/options");
}

export function getAdminStory(storyId: string): Promise<AdminStory> {
  return platformRequest<AdminStory>(`admin/stories/${storyId}`);
}

export function createAdminStory(input: AdminStoryInput): Promise<AdminStory> {
  return platformRequest<AdminStory>("admin/stories", {
    method: "POST",
    ...jsonBody(input),
  });
}

export function updateAdminStory(
  storyId: string,
  input: AdminStoryInput,
): Promise<AdminStory> {
  return platformRequest<AdminStory>(`admin/stories/${storyId}`, {
    method: "PATCH",
    ...jsonBody(input),
  });
}

export function transitionAdminStory(
  storyId: string,
  action: Exclude<AdminStoryAction, "delete">,
  reason: string,
): Promise<AdminStory> {
  return platformRequest<AdminStory>(`admin/stories/${storyId}/${action}`, {
    method: "POST",
    ...jsonBody({ reason }),
  });
}

export function deleteAdminStory(
  storyId: string,
  reason: string,
): Promise<void> {
  return platformRequest<void>(`admin/stories/${storyId}`, {
    method: "DELETE",
    ...jsonBody({ reason }),
  });
}
