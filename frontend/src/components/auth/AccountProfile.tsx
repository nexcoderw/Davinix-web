"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import { Icon } from "@/components/icons/Icon";
import {
  browserCurrentUser,
  browserSignOut,
  browserUpdateUser,
  browserUploadProfileImage,
  BrowserAuthError,
} from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";
import { parseMovie } from "@/lib/catalog/api";
import type { CatalogTitle } from "@/lib/catalog/types";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

type ReadyState = {
  status: "ready";
  user: AuthenticatedUser;
  creator: CreatorProfile | null;
  movies: CatalogTitle[];
};

type State =
  { status: "loading" } | ReadyState | { status: "error"; message: string };

const profileImageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxProfileImageBytes = 5 * 1024 * 1024;

function ProfileImageDropzone({
  kind,
  currentSrc,
  alt,
  file,
  onFile,
}: {
  kind: "avatar" | "cover";
  currentSrc: string;
  alt: string;
  file: File | null;
  onFile: (file: File) => void;
}) {
  const inputId = useId();
  const [preview, setPreview] = useState(currentSrc);

  useEffect(() => {
    if (!file) {
      setPreview(currentSrc);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, currentSrc]);

  const title = kind === "avatar" ? "Profile Photo" : "Cover Image";
  return (
    <div className={`profile-dropzone profile-dropzone--${kind}`}>
      <span>{title}</span>
      <label
        htmlFor={inputId}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const dropped = event.dataTransfer.files[0];
          if (dropped) onFile(dropped);
        }}
      >
        <MediaArtwork src={preview} alt={alt} />
        <span className="profile-dropzone__prompt">
          <Icon name="upload" />
          <b>{kind === "avatar" ? "Choose photo" : "Choose cover"}</b>
          <small>Drop an image here or browse your device</small>
        </span>
        <input
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const selected = event.target.files?.[0];
            if (selected) onFile(selected);
            event.target.value = "";
          }}
        />
      </label>
      <small>JPEG, PNG, or WebP · up to 5 MB</small>
    </div>
  );
}

function formatCount(value: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(value);
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "Film";
  return `${Math.max(1, Math.round(seconds / 60))} min`;
}

function ProfileFilmCard({
  movie,
  index,
}: {
  movie: CatalogTitle;
  index: number;
}) {
  return (
    <Link className="profile-film-card" href={`/movies/${movie.id}`}>
      <div className="profile-film-card__art">
        <MediaArtwork
          src={movie.backdropUrl || movie.posterUrl || cinematicArtwork(index)}
          alt={movie.title}
        />
        <span>{formatDuration(movie.durationSeconds)}</span>
      </div>
      <strong>{movie.title}</strong>
      <small>
        {movie.releaseDate
          ? new Date(movie.releaseDate).getUTCFullYear()
          : "Coming soon"}
        {movie.genres[0]?.name ? ` · ${movie.genres[0].name}` : ""}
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
        let creator: CreatorProfile | null = null;
        let movies: CatalogTitle[] = [];
        if (user.role === "creator" || user.role === "administrator") {
          creator = await platformRequest<CreatorProfile>("creators/me");
          const movieValue = await platformRequest<unknown>(
            `creators/${creator.id}/movies?page_size=50`,
          ).catch(() => null);
          movies = resultList<unknown>(movieValue)
            .map(parseMovie)
            .filter((movie): movie is CatalogTitle => movie !== null);
        }
        if (active) setState({ status: "ready", user, creator, movies });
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
    if (!profileImageTypes.has(file.type) || file.size > maxProfileImageBytes) {
      setMessage("Choose a JPEG, PNG, or WebP image up to 5 MB.");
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

  const { user, creator, movies } = state;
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
          <Link href="/billing">◎ Account</Link>
          <Link href="/account">▢ Privacy</Link>
          <Link href="/notifications">♧ Notifications</Link>
          <Link href="/account">⌁ Connected Accounts</Link>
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
            <ProfileImageDropzone
              kind="cover"
              currentSrc={cover}
              alt="Cover preview"
              file={coverFile}
              onFile={(file) => chooseImage(file, setCoverFile)}
            />
            <div className="profile-editor__form-grid">
              <ProfileImageDropzone
                kind="avatar"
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
                    <input value={user.username} readOnly />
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
                    <input value={user.email} readOnly />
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
          <button
            className="button button--primary button--compact"
            onClick={() => setEditing(true)}
          >
            Edit Profile
          </button>
        </div>
        <div className="profile-dashboard__stats">
          <div>
            <strong>{creator?.published_movie_count ?? movies.length}</strong>
            <span>Films</span>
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
          <Link href="/my-list">
            <strong>—</strong>
            <span>Saved</span>
          </Link>
        </div>
        <div className="profile-dashboard__tabs">
          <button className="is-active">My Films</button>
          <button>Series</button>
          <button>Playlists</button>
          <Link href="/my-list">Saved</Link>
          {creator ? (
            <Link
              className="button button--primary button--compact"
              href="/studio/new"
            >
              ＋ Create New Film
            </Link>
          ) : null}
        </div>
        {message ? (
          <p className="profile-dashboard__notice" role="status">
            {message}
          </p>
        ) : null}
        {movies.length ? (
          <div className="profile-film-grid">
            {movies.slice(0, 4).map((movie, index) => (
              <ProfileFilmCard key={movie.id} movie={movie} index={index} />
            ))}
          </div>
        ) : (
          <div className="profile-dashboard__empty">
            <div>
              <Icon name="film" />
              <p>Your published films will appear here.</p>
            </div>
            {creator ? (
              <Link href="/studio/new">Create your first film →</Link>
            ) : null}
          </div>
        )}
      </section>
    </main>
  );
}
