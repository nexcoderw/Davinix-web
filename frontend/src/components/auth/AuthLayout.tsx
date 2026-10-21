import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function AuthBrand({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <Link
      className={`auth-brand auth-brand--${tone}`}
      href="/"
      aria-label="DANIVIX home"
    >
      <img src="/danivix-mark.svg" alt="" width="34" height="34" />
      <span>DANIVIX</span>
    </Link>
  );
}

export function AuthArtwork({
  src,
  eyebrow,
  title,
  description,
  imagePosition,
}: {
  src: string;
  eyebrow?: string;
  title: ReactNode;
  description: ReactNode;
  imagePosition?: string;
}) {
  return (
    <aside className="auth-artwork" aria-label="DANIVIX cinematic artwork">
      <Image
        className="auth-artwork__image"
        src={src}
        alt=""
        fill
        priority
        sizes="(max-width: 800px) 100vw, 58vw"
        style={{ objectPosition: imagePosition }}
      />
      <div className="auth-artwork__shade" aria-hidden="true" />
      <div className="auth-artwork__top">
        <AuthBrand tone="light" />
      </div>
      <div className="auth-artwork__copy">
        {eyebrow ? <span className="auth-kicker">{eyebrow}</span> : null}
        <h2>{title}</h2>
        <span className="auth-accent-line" aria-hidden="true" />
        <p>{description}</p>
      </div>
    </aside>
  );
}

export function ScenicAuthShell({
  src,
  backHref,
  backLabel,
  children,
  imagePosition,
}: {
  src: string;
  backHref: string;
  backLabel: string;
  children: ReactNode;
  imagePosition?: string;
}) {
  return (
    <main className="auth-scenic-shell">
      <Image
        className="auth-scenic-shell__image"
        src={src}
        alt=""
        fill
        priority
        sizes="100vw"
        style={{ objectPosition: imagePosition }}
      />
      <div className="auth-scenic-shell__shade" aria-hidden="true" />
      <header className="auth-scenic-header">
        <AuthBrand tone="light" />
        <Link className="auth-back-link" href={backHref}>
          <span aria-hidden="true">←</span> {backLabel}
        </Link>
      </header>
      <div className="auth-scenic-content">{children}</div>
    </main>
  );
}
