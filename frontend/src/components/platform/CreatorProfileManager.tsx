"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ImageDropzone } from "@/components/forms/ImageDropzone";
import { browserUploadProfileImage } from "@/lib/auth/client";
import {
  jsonBody,
  platformRequest,
  PlatformError,
} from "@/lib/platform/client";
import type { CreatorProfile } from "@/lib/platform/types";

export function CreatorProfileManager() {
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  useEffect(() => {
    void platformRequest<CreatorProfile>("creators/me")
      .then(setProfile)
      .catch((reason: unknown) =>
        setError(
          reason instanceof PlatformError
            ? reason.message
            : "Creator profile could not be loaded.",
        ),
      );
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaved(false);
    try {
      let updated = await platformRequest<CreatorProfile>("creators/me", {
        method: "PATCH",
        ...jsonBody({
          display_name: String(form.get("display_name") ?? "").trim(),
          biography: String(form.get("biography") ?? "").trim(),
          avatar_url: profile?.avatar_url ?? "",
          cover_url: profile?.cover_url ?? "",
          public_region: String(form.get("public_region") ?? "").trim(),
        }),
      });
      if (avatarFile) await browserUploadProfileImage(avatarFile, "avatar");
      if (coverFile) await browserUploadProfileImage(coverFile, "cover");
      if (avatarFile || coverFile)
        updated = await platformRequest<CreatorProfile>("creators/me");
      setProfile(updated);
      setAvatarFile(null);
      setCoverFile(null);
      setSaved(true);
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Creator profile could not be saved.",
      );
    }
  }

  if (error && !profile)
    return (
      <div className="platform-state platform-state--error" role="alert">
        {error}
      </div>
    );
  if (!profile)
    return <div className="platform-state">Loading creator profile…</div>;
  return (
    <section className="platform-panel creator-manager">
      <div className="platform-section__heading">
        <div>
          <span className="eyebrow">PUBLIC CREATOR PROFILE</span>
          <h2>Manage your presence</h2>
        </div>
        <Link className="text-link" href={`/creators/${profile.id}`}>
          View public profile
        </Link>
      </div>
      <form className="studio-form" onSubmit={save}>
        <div className="studio-form-grid">
          <label>
            Display name
            <input name="display_name" defaultValue={profile.display_name} />
          </label>
          <label>
            Public region
            <input name="public_region" defaultValue={profile.public_region} />
          </label>
          <ImageDropzone
            label="Profile photo"
            currentSrc={profile.avatar_url}
            alt="Creator profile photo preview"
            shape="avatar"
            file={avatarFile}
            onFile={setAvatarFile}
            onError={setError}
          />
          <ImageDropzone
            label="Cover image"
            currentSrc={profile.cover_url}
            alt="Creator cover preview"
            shape="banner"
            file={coverFile}
            onFile={setCoverFile}
            onError={setError}
          />
        </div>
        <label>
          Biography
          <textarea
            name="biography"
            defaultValue={profile.biography}
            rows={4}
            maxLength={2000}
          />
        </label>
        {error ? (
          <div className="form-error" role="alert">
            {error}
          </div>
        ) : null}
        {saved ? (
          <div className="platform-notice" role="status">
            Creator profile saved.
          </div>
        ) : null}
        <button className="button button--primary">Save creator profile</button>
      </form>
    </section>
  );
}
