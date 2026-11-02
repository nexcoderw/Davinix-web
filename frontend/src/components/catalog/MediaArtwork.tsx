function safeMediaUrl(value: string): string | null {
  if (value.startsWith("blob:")) return value;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function MediaArtwork({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const safeSource = safeMediaUrl(src);
  return safeSource ? (
    <img className={className} src={safeSource} alt={alt} loading="lazy" />
  ) : (
    <div
      className={`artwork-placeholder ${className}`.trim()}
      role="img"
      aria-label={`${alt} artwork unavailable`}
    >
      <span>D</span>
    </div>
  );
}
