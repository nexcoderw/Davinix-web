import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountProfile } from "@/components/auth/AccountProfile";
import { CreatorProfileView } from "./CreatorProfileView";
import { FollowConnections } from "./FollowConnections";

const mocks = vi.hoisted(() => ({
  currentUser: vi.fn(),
  updateUser: vi.fn(),
  uploadProfileImage: vi.fn(),
  signOut: vi.fn(),
  platformRequest: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  ownedStories: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mocks.replace, refresh: mocks.refresh }),
}));

vi.mock("@/lib/auth/client", async () => {
  const actual =
    await vi.importActual<typeof import("@/lib/auth/client")>(
      "@/lib/auth/client",
    );
  return {
    ...actual,
    browserCurrentUser: mocks.currentUser,
    browserUpdateUser: mocks.updateUser,
    browserUploadProfileImage: mocks.uploadProfileImage,
    browserSignOut: mocks.signOut,
  };
});

vi.mock("@/lib/platform/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/platform/client")>(
    "@/lib/platform/client",
  );
  return { ...actual, platformRequest: mocks.platformRequest };
});

vi.mock("@/lib/writing/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/writing/client")>(
    "@/lib/writing/client",
  );
  return { ...actual, getOwnedTextStories: mocks.ownedStories };
});

const user = {
  id: "user-1",
  email: "amara@example.com",
  username: "amara.creates",
  displayName: "Amara N.",
  bio: "Filmmaker telling African stories.",
  avatarUrl: "",
  coverUrl: "",
  role: "creator",
};

const profile = {
  id: "123e4567-e89b-42d3-a456-426614174000",
  user_id: "123e4567-e89b-42d3-a456-426614174001",
  slug: "amara-creates",
  display_name: "Amara N.",
  username: "amara.creates",
  biography: "Filmmaker telling African stories.",
  avatar_url: "",
  cover_url: "",
  public_region: "Kigali, Rwanda",
  is_verified: true,
  follower_count: 1200,
  following_count: 248,
  published_movie_count: 1,
  published_story_count: 1,
  is_following: false,
};

const storyResponse = {
  id: "123e4567-e89b-42d3-a456-426614174002",
  title: "Echoes of Tomorrow",
  synopsis: "A cinematic journey.",
  cover_url: "",
  genre_id: null,
  genre_name: "Fantasy",
  owner_name: "Amara N.",
  owner_profile_id: profile.id,
  owner_user_id: profile.user_id,
  status: "published",
  published_at: "2026-01-02T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-02T00:00:00Z",
  chapters: [],
};

const ownedStory = {
  id: storyResponse.id,
  title: storyResponse.title,
  synopsis: storyResponse.synopsis,
  coverUrl: "",
  genreId: null,
  genreName: "Fantasy",
  ownerName: "Amara N.",
  ownerProfileId: profile.id,
  ownerUserId: profile.user_id,
  status: "published" as const,
  publishedAt: storyResponse.published_at,
  createdAt: storyResponse.created_at,
  updatedAt: storyResponse.updated_at,
  chapters: [],
};

describe("profile surfaces", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.currentUser.mockResolvedValue(user);
    mocks.updateUser.mockResolvedValue(user);
    mocks.ownedStories.mockResolvedValue([ownedStory]);
    mocks.uploadProfileImage.mockImplementation(
      (_file: File, kind: "avatar" | "cover") =>
        Promise.resolve({
          ...user,
          avatarUrl: kind === "avatar" ? "/profile-avatar.png" : "",
          coverUrl: kind === "cover" ? "/profile-cover.png" : "",
        }),
    );
    mocks.platformRequest.mockImplementation((path: string) => {
      if (path === "creators/me") return Promise.resolve(profile);
      if (path.includes("/stories"))
        return Promise.resolve({ results: [storyResponse] });
      if (path.includes("/followers")) {
        return Promise.resolve({
          results: [
            {
              id: "follower-1",
              display_name: "Kofi Mensah",
              username: "kofi.films",
              avatar_url: "",
              creator_profile_id: "123e4567-e89b-42d3-a456-426614174009",
              is_following: false,
            },
          ],
        });
      }
      if (path.includes("/following")) {
        return Promise.resolve({
          results: [
            {
              ...profile,
              id: "123e4567-e89b-42d3-a456-426614174008",
              display_name: "Lina Okafor",
              username: "lina.stories",
              is_following: true,
            },
          ],
        });
      }
      if (path.endsWith("/follow")) return Promise.resolve(undefined);
      return Promise.resolve(profile);
    });
  });

  it("renders the owner dashboard and opens the cinematic edit form", async () => {
    render(<AccountProfile />);
    expect(
      await screen.findByRole("heading", { name: "Amara N." }),
    ).toBeVisible();
    expect(screen.getByText("Echoes of Tomorrow")).toBeVisible();
    expect(screen.getByText("1.2K")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
    expect(screen.getByRole("heading", { name: "Edit Profile" })).toBeVisible();
    expect(screen.getByLabelText("Full Name")).toHaveValue("Amara N.");
    expect(screen.getByLabelText("Location")).toHaveValue("Kigali, Rwanda");
    expect(screen.queryByLabelText(/image URL/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Choose photo/i)).toHaveAttribute(
      "accept",
      "image/jpeg,image/png,image/webp",
    );
  });

  it("uploads a selected profile photo from the edit dropzone", async () => {
    render(<AccountProfile />);
    await screen.findByRole("heading", { name: "Amara N." });
    fireEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
    const image = new File(["image"], "avatar.png", { type: "image/png" });
    fireEvent.change(screen.getByLabelText(/Choose photo/i), {
      target: { files: [image] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    await waitFor(() =>
      expect(mocks.uploadProfileImage).toHaveBeenCalledWith(image, "avatar"),
    );
  });

  it("renders public stories and connects the follow action", async () => {
    render(<CreatorProfileView profileId={profile.id} />);
    expect(
      await screen.findByRole("heading", { name: "Amara N." }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Echoes of Tomorrow" }),
    ).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Follow" }));
    await waitFor(() =>
      expect(mocks.platformRequest).toHaveBeenCalledWith(
        `creators/${profile.id}/follow`,
        expect.objectContaining({ method: "POST" }),
      ),
    );
    expect(screen.getByRole("button", { name: "Following" })).toBeVisible();
  });

  it("renders searchable follower rows with the creator context", async () => {
    render(<FollowConnections profileId={profile.id} kind="followers" />);
    expect(await screen.findByText("Kofi Mensah")).toBeVisible();
    expect(screen.getByRole("link", { name: "Followers (1200)" })).toHaveClass(
      "is-active",
    );

    fireEvent.click(screen.getByRole("button", { name: "Follow" }));
    await waitFor(() =>
      expect(mocks.platformRequest).toHaveBeenCalledWith(
        "creators/123e4567-e89b-42d3-a456-426614174009/follow",
        expect.objectContaining({ method: "POST" }),
      ),
    );

    fireEvent.change(screen.getByRole("searchbox", { name: "Search people" }), {
      target: { value: "missing" },
    });
    expect(screen.getByText("No connections to show.")).toBeVisible();
  });

  it("allows an existing following connection to be removed", async () => {
    render(<FollowConnections profileId={profile.id} kind="following" />);
    expect(await screen.findByText("Lina Okafor")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Following" }));
    await waitFor(() =>
      expect(mocks.platformRequest).toHaveBeenCalledWith(
        "creators/123e4567-e89b-42d3-a456-426614174008/follow",
        expect.objectContaining({ method: "DELETE" }),
      ),
    );
  });
});
