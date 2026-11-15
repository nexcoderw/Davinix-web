"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthBrand } from "@/components/auth/AuthLayout";
import { ImageDropzone } from "@/components/forms/ImageDropzone";
import {
  browserCurrentUser,
  browserUpdateUser,
  browserUploadProfileImage,
  BrowserAuthError,
} from "@/lib/auth/client";
import type { AuthenticatedUser } from "@/lib/auth/types";

const artwork = {
  gold: "/Braided warrior over a golden kingdom-1.png",
  dawn: "/Golden Dawn Over a Misty Castle Valley-2.png",
  violet: "/Lone Traveler Beneath the Violet Moon-3.png",
  midnight: "/Violet Mountain Valley at Midnight-4.png",
} as const;

const avatarChoices = [
  { label: "Violet traveler", src: artwork.violet, position: "24% 48%" },
  { label: "Golden warrior", src: artwork.gold, position: "41% 38%" },
  { label: "Dawn kingdom", src: artwork.dawn, position: "78% 50%" },
  { label: "Midnight valley", src: artwork.midnight, position: "72% 48%" },
  { label: "Violet kingdom", src: artwork.violet, position: "78% 48%" },
  { label: "Golden citadel", src: artwork.gold, position: "18% 44%" },
  { label: "Misty peaks", src: artwork.dawn, position: "50% 34%" },
  { label: "Purple horizon", src: artwork.midnight, position: "48% 56%" },
] as const;

const interests = [
  { label: "Action", src: artwork.violet, position: "24% 58%" },
  { label: "Fantasy", src: artwork.violet, position: "72% 48%" },
  { label: "Drama", src: artwork.gold, position: "40% 38%" },
  { label: "Sci-Fi", src: artwork.midnight, position: "62% 50%" },
  { label: "Romance", src: artwork.dawn, position: "18% 42%" },
  { label: "Documentary", src: artwork.gold, position: "82% 48%" },
] as const;

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; user: AuthenticatedUser };

function Progress({ step }: { step: number }) {
  const labels = ["Profile", "Avatar", "Interests"];
  return (
    <ol className="onboarding-progress" aria-label="Profile setup progress">
      {labels.map((label, index) => (
        <li
          key={label}
          className={index <= Math.min(step, 2) ? "is-complete" : undefined}
          aria-current={index === Math.min(step, 2) ? "step" : undefined}
        >
          <span aria-hidden="true">{index <= step ? "✓" : ""}</span>
          <small>{label}</small>
        </li>
      ))}
    </ol>
  );
}

function Checkmark() {
  return (
    <span className="onboarding-check" aria-hidden="true">
      ✓
    </span>
  );
}

export function OnboardingFlow() {
  const router = useRouter();
  const [loadState, setLoadState] = useState<LoadState>({ status: "loading" });
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [creatorIntent, setCreatorIntent] = useState<"watch" | "create">(
    "watch",
  );
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    browserCurrentUser()
      .then((user) => {
        if (!active) return;
        setLoadState({ status: "ready", user });
        setDisplayName(user.displayName || user.username);
        setBio(user.bio);
        setAvatarUrl(user.avatarUrl);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof BrowserAuthError && error.status === 401) {
          router.replace("/login?returnTo=%2Fonboarding");
          return;
        }
        setLoadState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Your profile could not be loaded.",
        });
      });
    return () => {
      active = false;
    };
  }, [router]);

  if (loadState.status === "loading") {
    return (
      <main className="onboarding-shell onboarding-state">
        <AuthBrand tone="light" />
        <p role="status">Preparing your profile…</p>
      </main>
    );
  }

  if (loadState.status === "error") {
    return (
      <main className="onboarding-shell onboarding-state">
        <AuthBrand tone="light" />
        <h1>We couldn&apos;t open profile setup.</h1>
        <p role="alert">{loadState.message}</p>
        <button
          className="button button--secondary"
          onClick={() => location.reload()}
        >
          Try again
        </button>
      </main>
    );
  }

  const user = loadState.user;
  const chosenAvatar = avatarChoices[selectedAvatar];
  const previewAvatar = avatarUrl || chosenAvatar.src;

  async function saveProfile(nextStep: number, selectedUrl = avatarUrl) {
    setPending(true);
    setMessage("");
    try {
      const persistedAvatar = selectedUrl.startsWith("/")
        ? new URL(selectedUrl, window.location.origin).href
        : selectedUrl;
      let updated = await browserUpdateUser({
        displayName: displayName.trim(),
        bio: bio.trim(),
        ...(avatarFile ? {} : { avatarUrl: persistedAvatar }),
      });
      if (avatarFile)
        updated = await browserUploadProfileImage(avatarFile, "avatar");
      setLoadState({ status: "ready", user: updated });
      setAvatarUrl(updated.avatarUrl || persistedAvatar);
      setAvatarFile(null);
      setStep(nextStep);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Your profile could not be saved.",
      );
    } finally {
      setPending(false);
    }
  }

  function toggleInterest(label: string) {
    setSelectedInterests((current) =>
      current.includes(label)
        ? current.filter((item) => item !== label)
        : [...current, label],
    );
  }

  function finishSetup() {
    if (selectedInterests.length < 3) {
      setMessage("Choose at least three interests to continue.");
      return;
    }
    localStorage.setItem(
      "danivix_onboarding_preferences",
      JSON.stringify({
        interests: selectedInterests,
        creatorIntent,
        complete: true,
      }),
    );
    setMessage("");
    setStep(3);
  }

  return (
    <main className="onboarding-shell">
      <header className="onboarding-header">
        <AuthBrand tone="light" />
        <Progress step={step} />
        <span className="onboarding-help">
          <span aria-hidden="true">?</span> Help
        </span>
      </header>

      {step === 0 ? (
        <section
          className="onboarding-panel onboarding-profile"
          aria-labelledby="profile-title"
        >
          <Image src={artwork.violet} alt="" fill priority sizes="60vw" />
          <div className="onboarding-panel-shade" aria-hidden="true" />
          <form
            className="onboarding-profile-form"
            onSubmit={(event) => {
              event.preventDefault();
              void saveProfile(1);
            }}
          >
            <div className="onboarding-heading">
              <h1 id="profile-title">Let&apos;s create your profile</h1>
              <p>Tell us how you would like to appear on DANIVIX.</p>
            </div>
            <div className="onboarding-photo-placeholder" aria-hidden="true">
              <span>▣</span>
              <small>Add photo</small>
            </div>
            <label>
              Display name
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={80}
                required
              />
            </label>
            <label>
              Username
              <input
                value={user.username}
                readOnly
                aria-describedby="username-note"
              />
              <small id="username-note">Your unique name on DANIVIX.</small>
            </label>
            <label>
              Bio <span>(optional)</span>
              <textarea
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="A little about you…"
              />
            </label>
            {message ? (
              <p className="form-message" role="alert">
                {message}
              </p>
            ) : null}
            <button
              className="button button--primary button--full"
              disabled={pending}
            >
              {pending ? "Saving…" : "Continue"}
            </button>
            <small className="onboarding-update-note">
              You can update these details anytime.
            </small>
          </form>
        </section>
      ) : null}

      {step === 1 ? (
        <>
          <section
            className="onboarding-panel onboarding-avatar"
            aria-labelledby="avatar-title"
          >
            <div className="onboarding-heading">
              <h1 id="avatar-title">Make it yours</h1>
              <p>
                Upload a photo from your device or choose a cinematic avatar.
              </p>
            </div>
            <div className="onboarding-avatar-layout">
              <div className="onboarding-avatar-preview">
                <ImageDropzone
                  label="Profile photo"
                  currentSrc={previewAvatar}
                  alt="Selected profile avatar"
                  shape="avatar"
                  file={avatarFile}
                  onFile={(file) => {
                    setAvatarFile(file);
                    setAvatarUrl("");
                  }}
                  onError={setMessage}
                  disabled={pending}
                />
              </div>
              <div
                className="onboarding-avatar-grid"
                role="radiogroup"
                aria-label="Avatar choices"
              >
                {avatarChoices.map((avatar, index) => (
                  <button
                    key={`${avatar.label}-${index}`}
                    className={
                      index === selectedAvatar && !avatarUrl
                        ? "is-selected"
                        : undefined
                    }
                    type="button"
                    role="radio"
                    aria-checked={index === selectedAvatar && !avatarUrl}
                    aria-label={avatar.label}
                    onClick={() => {
                      setSelectedAvatar(index);
                      setAvatarUrl("");
                      setAvatarFile(null);
                    }}
                  >
                    <Image
                      src={avatar.src}
                      alt=""
                      fill
                      sizes="8rem"
                      style={{ objectPosition: avatar.position }}
                    />
                    {index === selectedAvatar && !avatarUrl ? (
                      <Checkmark />
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
            {message ? (
              <p className="form-message" role="alert">
                {message}
              </p>
            ) : null}
          </section>
          <nav className="onboarding-actions" aria-label="Avatar step actions">
            <button type="button" onClick={() => setStep(0)}>
              Back
            </button>
            <button
              type="button"
              className="onboarding-skip"
              onClick={() => setStep(2)}
            >
              Skip for now
            </button>
            <button
              type="button"
              className="button button--primary"
              disabled={pending}
              onClick={() => void saveProfile(2, avatarUrl || chosenAvatar.src)}
            >
              {pending ? "Saving…" : "Continue"}
            </button>
          </nav>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <section
            className="onboarding-panel onboarding-interests"
            aria-labelledby="interests-title"
          >
            <div className="onboarding-heading">
              <h1 id="interests-title">What do you love watching?</h1>
              <p>Choose at least 3 interests for better recommendations.</p>
            </div>
            <div className="onboarding-interest-grid">
              {interests.map((interest) => {
                const selected = selectedInterests.includes(interest.label);
                return (
                  <button
                    key={interest.label}
                    type="button"
                    className={selected ? "is-selected" : undefined}
                    aria-pressed={selected}
                    onClick={() => toggleInterest(interest.label)}
                  >
                    <Image
                      src={interest.src}
                      alt=""
                      fill
                      sizes="(max-width: 800px) 100vw, 30vw"
                      style={{ objectPosition: interest.position }}
                    />
                    <span>{interest.label}</span>
                    {selected ? <Checkmark /> : null}
                  </button>
                );
              })}
            </div>
            <small className="onboarding-selection-count">
              {selectedInterests.length} interests selected
            </small>
            <fieldset className="onboarding-intent">
              <legend>
                Interested in creating films? <span>(optional)</span>
              </legend>
              <label
                className={
                  creatorIntent === "watch" ? "is-selected" : undefined
                }
              >
                <input
                  type="radio"
                  name="creatorIntent"
                  value="watch"
                  checked={creatorIntent === "watch"}
                  onChange={() => setCreatorIntent("watch")}
                />
                <img src="/danivix-mark.svg" alt="" />
                <span>
                  <strong>I&apos;m here to watch</strong>
                  <small>Explore and enjoy great stories.</small>
                </span>
              </label>
              <label
                className={
                  creatorIntent === "create" ? "is-selected" : undefined
                }
              >
                <input
                  type="radio"
                  name="creatorIntent"
                  value="create"
                  checked={creatorIntent === "create"}
                  onChange={() => setCreatorIntent("create")}
                />
                <span aria-hidden="true">✦</span>
                <span>
                  <strong>I&apos;d like to create too</strong>
                  <small>Explore DANIVIX creative tools.</small>
                </span>
              </label>
            </fieldset>
            {message ? (
              <p className="form-message" role="alert">
                {message}
              </p>
            ) : null}
          </section>
          <nav
            className="onboarding-actions"
            aria-label="Interest step actions"
          >
            <button type="button" onClick={() => setStep(1)}>
              Back
            </button>
            <button
              type="button"
              className="onboarding-skip"
              onClick={() => setStep(3)}
            >
              Skip for now
            </button>
            <button
              type="button"
              className="button button--primary"
              onClick={finishSetup}
            >
              Finish setup
            </button>
          </nav>
        </>
      ) : null}

      {step === 3 ? (
        <section className="onboarding-ready" aria-labelledby="ready-title">
          <div className="onboarding-success-mark" aria-hidden="true">
            ✓
          </div>
          <span className="onboarding-ready-avatar">
            <img
              src={previewAvatar}
              alt=""
              style={{ objectPosition: chosenAvatar.position }}
            />
          </span>
          <div className="onboarding-heading">
            <h1 id="ready-title">
              Welcome to DANIVIX, {displayName || user.username}!
            </h1>
            <p>Your profile is ready. Your next story is waiting.</p>
          </div>
          <div className="onboarding-destination-grid">
            <article>
              <Image src={artwork.gold} alt="" fill sizes="50vw" />
              <div>
                <h2>Discover Movies &amp; Series</h2>
                <p>
                  Explore extraordinary worlds, unforgettable characters and new
                  stories.
                </p>
                <Link className="button button--primary" href="/explore">
                  ▶ Start watching
                </Link>
              </div>
            </article>
            <article>
              <Image src={artwork.violet} alt="" fill sizes="50vw" />
              <div>
                <h2>Write Your Story</h2>
                <p>
                  Create chapters and publish for readers without credits or
                  generation fees.
                </p>
                <Link className="button button--secondary" href="/stories/new">
                  ✦ Start writing
                </Link>
              </div>
            </article>
          </div>
          <small>
            You can change your profile details anytime from your account.
          </small>
        </section>
      ) : null}
    </main>
  );
}
