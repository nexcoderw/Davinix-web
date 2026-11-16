"use client";

import { useEffect, useId, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { Icon } from "@/components/icons/Icon";

export const acceptedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
export const maxImageBytes = 5 * 1024 * 1024;

export function imageFileError(file: File): string {
  if (!acceptedImageTypes.has(file.type) || file.size > maxImageBytes)
    return "Choose a JPEG, PNG, or WebP image up to 5 MB.";
  return "";
}

export function ImageDropzone({
  label,
  currentSrc = "",
  alt,
  file,
  onFile,
  onError,
  disabled = false,
  busy = false,
  shape = "landscape",
  hint = "JPEG, PNG, or WebP · up to 5 MB",
}: {
  label: string;
  currentSrc?: string;
  alt: string;
  file: File | null;
  onFile: (file: File) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
  busy?: boolean;
  shape?: "avatar" | "compact" | "portrait" | "landscape" | "banner";
  hint?: string;
}) {
  const inputId = useId();
  const [preview, setPreview] = useState(currentSrc);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview(currentSrc);
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, currentSrc]);

  function choose(nextFile: File | undefined) {
    if (!nextFile || disabled || busy) return;
    const error = imageFileError(nextFile);
    onError?.(error);
    if (!error) onFile(nextFile);
  }

  return (
    <div className={`image-dropzone image-dropzone--${shape}`}>
      <span className="image-dropzone__label">{label}</span>
      <label
        className={dragging ? "is-dragging" : undefined}
        htmlFor={inputId}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled && !busy) setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          choose(event.dataTransfer.files[0]);
        }}
      >
        {preview ? <MediaArtwork src={preview} alt={alt} /> : null}
        <span className="image-dropzone__prompt">
          <Icon name="upload" />
          <b>{busy ? "Uploading image…" : "Drop image here or browse"}</b>
          <small>
            {preview ? "Choose a replacement image" : "Choose from your device"}
          </small>
        </span>
        <input
          id={inputId}
          type="file"
          aria-label={
            shape === "avatar"
              ? "Choose photo"
              : `Choose ${label.toLowerCase()}`
          }
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled || busy}
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>
      <small>{hint}</small>
    </div>
  );
}
