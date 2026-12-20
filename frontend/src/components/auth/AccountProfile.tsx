"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { Icon } from "@/components/icons/Icon";
import {
  ImageDropzone,
  imageFileError,
} from "@/components/forms/ImageDropzone";
import {
  browserCurrentUser,
  browserSignOut,
  browserUpdateUser,
  browserUploadProfileImage,
  BrowserAuthError,
} from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";
import { getOwnedTextStories } from "@/lib/writing/client";
import type { TextStory } from "@/lib/writing/types";
import {
  jsonBody,
  platformRequest,
  PlatformError,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

type ReadyState = {
  status: "ready";
  user: AuthenticatedUser;
  creator: CreatorProfile | null;
  stories: TextStory[];
};

type State =
  { status: "loading" } | ReadyState | { status: "error"; message: string };

function formatCount(value: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

function ProfileStoryCard({
  story,
  index,
}: {
  story: TextStory;
  index: number;
}) {
  const href =
    story.status === "published"
      ? `/stories/read/${story.id}`
      : `/stories/manage/${story.id}`;
  return (
    <Link className="profile-film-card" href={href}>
      <div className="profile-film-card__art">
        <MediaArtwork
          src={story.coverUrl || cinematicArtwork(index)}
          alt={story.title}
        />
        <span>{story.chapters.length} chapters</span>
      </div>
      <strong>{story.title}</strong>
      <small>
        {story.genreName || "Original story"} · {story.status}
      </small>
    </Link>
  );
}

export function AccountProfile() {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const user = await browserCurrentUser();
        const [creator, stories] = await Promise.all([
          platformRequest<CreatorProfile>("creators/me"),
          getOwnedTextStories(),
        ]);
        if (active) setState({ status: "ready", user, creator, stories });
      } catch (error) {
        if (!active) return;
        if (error instanceof BrowserAuthError && error.status === 401) {
          router.replace("/login?returnTo=%2Faccount");
          return;
        }
        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Your profile could not be loaded.",
        });
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [router]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.status !== "ready") return;
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setMessage("");
    try {
      const user = await browserUpdateUser({
        displayName: String(form.get("displayName") ?? "").trim(),
        bio: String(form.get("bio") ?? "").trim(),
      });
      let updatedUser = user;
      let creator = state.creator;
      if (creator) {
        creator = await platformRequest<CreatorProfile>("creators/me", {
          method: "PATCH",
          ...jsonBody({
            display_name: user.displayName || user.username,
            biography: user.bio,
            public_region: String(form.get("publicRegion") ?? "").trim(),
          }),
        });
      }
      if (avatarFile)
        updatedUser = await browserUploadProfileImage(avatarFile, "avatar");
      if (coverFile)
        updatedUser = await browserUploadProfileImage(coverFile, "cover");
      if (creator) {
        creator = {
          ...creator,
          avatar_url: updatedUser.avatarUrl,
          cover_url: updatedUser.coverUrl,
        };
      }
      setState({ ...state, user: updatedUser, creator });
      setAvatarFile(null);
      setCoverFile(null);
      setEditing(false);
      setMessage("Profile saved.");
    } catch (error) {
      setMessage(
        error instanceof BrowserAuthError || error instanceof PlatformError
          ? error.message
          : "Your profile could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  function chooseImage(file: File, update: (file: File) => void) {
    const error = imageFileError(file);
    if (error) {
      setMessage(error);
      return;
    }
    setMessage("");
    update(file);
  }

  function cancelEditing() {
    setAvatarFile(null);
    setCoverFile(null);
    setMessage("");
    setEditing(false);
  }

  async function logOut() {
    try {
      await browserSignOut();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  async function shareProfile(profileId: string) {
    const url = `${window.location.origin}/creators/${profileId}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: displayName, url });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setMessage("Profile link copied.");
      } else {
        setMessage("Sharing is not supported by this browser.");
      }
    } catch (error) {
      if ((error as { name?: string }).name !== "AbortError") {
        setMessage("Your profile could not be shared.");
      }
    }
  }

  if (state.status === "loading") {
    return (
      <main className="profile-page">
        <div className="platform-state">Loading your profile…</div>
      </main>
    );
  }
  if (state.status === "error") {
    return (
      <main className="profile-page">
        <div className="platform-state platform-state--error" role="alert">
          {state.message}
        </div>
      </main>
    );
  }

  const { user, creator, stories } = state;
  const displayName =
    creator?.display_name || user.displayName || user.username;
  const biography = creator?.biography || user.bio;
  const avatar = creator?.avatar_url || user.avatarUrl || cinematicArtwork(0);
  const cover = creator?.cover_url || user.coverUrl || cinematicArtwork(1);

  if (editing) {
    return (
      <main className="profile-settings-page">
        <aside className="profile-settings-nav" aria-label="Account settings">
          <p>Account Settings</p>
          <button className="is-active" type="button">
            <Icon name="user" /> Edit Profile
          </button>
          <Link href="/billing">◎ Billing & plans</Link>
          <Link href="/notifications">♧ Notifications</Link>
          <button type="button" onClick={() => void logOut()}>
            Sign out
          </button>
        </aside>
        <section className="profile-editor">
          <div className="profile-editor__heading">
            <div>
              <h1>Edit Profile</h1>
              <p>
                Update your public profile. This is how others will see you on
                DANIVIX.
              </p>
            </div>
            <button className="text-button" onClick={cancelEditing}>
              ← Back to profile
            </button>
          </div>
          <form onSubmit={saveProfile}>
            <ImageDropzone
              label="Cover image"
              shape="banner"
              currentSrc={cover}
              alt="Cover preview"
              file={coverFile}
              onFile={(file) => chooseImage(file, setCoverFile)}
            />
            <div className="profile-editor__form-grid">
              <ImageDropzone
                label="Profile photo"
                shape="avatar"
                currentSrc={avatar}
                alt={`${displayName} profile photo preview`}
                file={avatarFile}
                onFile={(file) => chooseImage(file, setAvatarFile)}
              />
              <div className="profile-editor__fields">
                <div className="profile-editor__row">
                  <label>
                    Full Name
                    <input
                      name="displayName"
                      defaultValue={displayName}
                      maxLength={80}
                    />
                  </label>
                  <label>
                    Username
                    <input
                      aria-label="Username"
                      value={user.username}
                      readOnly
                    />
                  </label>
                </div>
                <label>
                  Bio
                  <textarea
                    name="bio"
                    defaultValue={biography}
                    rows={4}
                    maxLength={500}
                  />
                </label>
                <div className="profile-editor__row">
                  <label>
                    Location
                    <input
                      name="publicRegion"
                      defaultValue={creator?.public_region}
                      placeholder="City, country"
                    />
                  </label>
                  <label>
                    Email
                    <input aria-label="Email" value={user.email} readOnly />
                  </label>
                </div>
              </div>
            </div>
            {message ? (
              <p className="form-message" role="status">
                {message}
              </p>
            ) : null}
            <div className="profile-editor__actions">
              <button
                className="button button--secondary"
                type="button"
                onClick={cancelEditing}
              >
                Cancel
              </button>
              <button className="button button--primary" disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <section className="profile-dashboard">
        <div className="profile-dashboard__cover">
          <MediaArtwork src={cover} alt="" />
        </div>
        <div className="profile-dashboard__identity">
          <MediaArtwork
            className="profile-dashboard__avatar"
            src={avatar}
            alt={displayName}
          />
          <div className="profile-dashboard__bio">
            <h1>{displayName}</h1>
            <span>@{user.username}</span>
            <p>{biography || "Tell the DANIVIX community about your work."}</p>
            {creator?.public_region ? (
              <small>⌖ {creator.public_region}</small>
            ) : null}
          </div>
          <div className="public-profile__actions">
            <button
              className="button button--primary button--compact"
              onClick={() => setEditing(true)}
            >
              Edit Profile
            </button>
            {creator ? (
              <button
                className="button button--secondary button--compact"
                type="button"
                onClick={() => void shareProfile(creator.id)}
              >
                Share Profile
              </button>
            ) : null}
          </div>
        </div>
        <div className="profile-dashboard__stats">
          <div>
            <strong>
              {creator?.published_story_count ??
                stories.filter((story) => story.status === "published").length}
            </strong>
            <span>Stories</span>
          </div>
          <Link
            href={creator ? `/creators/${creator.id}/followers` : "/creators"}
          >
            <strong>{formatCount(creator?.follower_count ?? 0)}</strong>
            <span>Followers</span>
          </Link>
          <Link
            href={creator ? `/creators/${creator.id}/following` : "/creators"}
          >
            <strong>{formatCount(creator?.following_count ?? 0)}</strong>
            <span>Following</span>
          </Link>
        </div>
        <div className="profile-dashboard__tabs">
          <button className="is-active">My Stories</button>
          <Link
            className="button button--primary button--compact"
            href="/stories/new"
          >
            ＋ Write New Story
          </Link>
        </div>
        {message ? (
          <p className="profile-dashboard__notice" role="status">
            {message}
          </p>
        ) : null}
        {stories.length ? (
          <div className="profile-film-grid">
            {stories.map((story, index) => (
              <ProfileStoryCard key={story.id} story={story} index={index} />
            ))}
          </div>
        ) : (
          <div className="profile-dashboard__empty">
            <div>
              <Icon name="library" />
              <p>Your stories will appear here.</p>
            </div>
            <Link href="/stories/new">Write your first story</Link>
          </div>
        )}
      </section>
    </main>
  );
}
