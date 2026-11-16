"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ImageDropzone } from "@/components/forms/ImageDropzone";
import type { Genre } from "@/lib/catalog/types";
import {
  createTextStory,
  uploadTextStoryCover,
  WritingError,
} from "@/lib/writing/client";
import type { FieldErrors } from "@/lib/writing/types";

export function CreateStoryForm({ genres }: { genres: Genre[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});
  const [requestId] = useState(() => crypto.randomUUID());
  const [coverFile, setCoverFile] = useState<File | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setFields({});
    const data = new FormData(event.currentTarget);
    try {
      let story = await createTextStory(
        {
          title: String(data.get("title") ?? "").trim(),
          synopsis: String(data.get("synopsis") ?? "").trim(),
          coverUrl: "",
          genreId: String(data.get("genreId") ?? "") || null,
        },
        requestId,
      );
      if (coverFile) story = await uploadTextStoryCover(story.id, coverFile);
      router.push(`/stories/manage/${story.id}`);
    } catch (error) {
      if (error instanceof WritingError) {
        setMessage(
          error.status === 401
            ? "Your session expired. Sign in again to continue."
            : error.message,
        );
        setFields(error.fields);
      } else {
        setMessage(
          "Your draft could not be created. Check your connection and try again.",
        );
      }
      setPending(false);
    }
  }

  return (
    <form
      className="story-create-form glass-panel"
      onSubmit={submit}
      noValidate
    >
      <div className="field-group">
        <label htmlFor="story-title">Story title</label>
        <input
          id="story-title"
          name="title"
          maxLength={200}
          required
          aria-invalid={Boolean(fields.title)}
        />
        {fields.title && (
          <span className="field-error">{fields.title.join(" ")}</span>
        )}
      </div>
      <div className="field-group">
        <label htmlFor="story-synopsis">Synopsis</label>
        <textarea
          id="story-synopsis"
          name="synopsis"
          maxLength={2000}
          rows={5}
          aria-invalid={Boolean(fields.synopsis)}
        />
        <span className="field-hint">
          You can refine this before publishing.
        </span>
        {fields.synopsis && (
          <span className="field-error">{fields.synopsis.join(" ")}</span>
        )}
      </div>
      <div className="story-create-form__row">
        <div className="field-group story-create-form__genre">
          <label htmlFor="story-genre">Genre</label>
          <select id="story-genre" name="genreId">
            <option value="">Choose later</option>
            {genres.map((genre) => (
              <option value={genre.id} key={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field-group story-create-form__cover">
          <ImageDropzone
            label="Cover image"
            alt="Selected story cover preview"
            shape="compact"
            file={coverFile}
            onFile={setCoverFile}
            onError={setMessage}
            disabled={pending}
          />
          {fields.cover_url && (
            <span className="field-error">{fields.cover_url.join(" ")}</span>
          )}
        </div>
      </div>
      <p className="free-writing-note">
        Writing, saving, previewing, and publishing text stories is free. This
        does not use AI movie credits.
      </p>
      <div className="form-message" role="alert" aria-live="polite">
        {message}
      </div>
      <button
        className="button button--primary button--full"
        type="submit"
        disabled={pending}
      >
        {pending ? "Creating draft…" : "Create free draft"}
      </button>
    </form>
  );
}
