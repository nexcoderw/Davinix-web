"use client";

import { useEffect, useState } from "react";
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
import { HlsVideo } from "@/components/playback/HlsVideo";
import { browserCsrfToken } from "@/lib/auth/client";
import {
  localPlaybackUrl,
  parseInteractiveSession,
} from "@/lib/catalog/interactive";
import type {
  InteractiveSession,
  InteractiveStory,
  StoryCharacter,
} from "@/lib/catalog/types";

type ReaderState =
  | { status: "loading" }
  | { status: "setup" }
  | { status: "reading"; session: InteractiveSession }
  | { status: "error"; message: string };

async function readResponse(response: Response): Promise<InteractiveSession> {
  const body = (await response.json()) as unknown;
  if (!response.ok) {
    const error = body as { detail?: unknown };
    throw new Error(
      typeof error.detail === "string"
        ? error.detail
        : "The story could not continue.",
    );
  }
  const session = parseInteractiveSession(body);
  if (!session) throw new Error("The story service returned invalid data.");
  return session;
}

export function StoryReader({ story }: { story: InteractiveStory }) {
  const [state, setState] = useState<ReaderState>({ status: "loading" });
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/stories/${story.id}/sessions`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 204) return setState({ status: "setup" });
        const session = await readResponse(response);
        setState(
          session.status === "setup"
            ? { status: "setup" }
            : { status: "reading", session },
        );
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "The story could not load.",
          });
      });
    return () => controller.abort();
  }, [story.id]);

  async function start(character?: StoryCharacter) {
    setPending(true);
    try {
      const csrf = await browserCsrfToken();
      const response = await fetch(`/api/stories/${story.id}/sessions`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", "x-csrf-token": csrf },
        body: JSON.stringify({ characterId: character?.id }),
      });
      setState({ status: "reading", session: await readResponse(response) });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error ? error.message : "The story could not start.",
      });
    } finally {
      setPending(false);
    }
  }

  async function act(body: Record<string, string>) {
    if (state.status !== "reading") return;
    setPending(true);
    try {
      const csrf = await browserCsrfToken();
      const response = await fetch(
        `/api/stories/sessions/${state.session.id}`,
        {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json", "x-csrf-token": csrf },
          body: JSON.stringify(body),
        },
      );
      setState({ status: "reading", session: await readResponse(response) });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "The story could not continue.",
      });
    } finally {
      setPending(false);
    }
  }

  if (state.status === "loading")
    return <div className="reader-status">Restoring your journey…</div>;
  if (state.status === "error")
    return (
      <div className="reader-status" role="alert">
        {state.message}
      </div>
    );
  if (state.status === "setup")
    return (
      <section className="reader-setup" aria-labelledby="character-heading">
        <span className="eyebrow">ENTER THE STORY</span>
        <h1 id="character-heading">
          {story.characters.length
            ? "Choose your character"
            : "Begin your journey"}
        </h1>
        {story.characters.length ? (
          <div className="character-grid">
            {story.characters.map((character) => (
              <button
                type="button"
                className="character-card"
                key={character.id}
                disabled={pending}
                onClick={() => void start(character)}
              >
                <MediaArtwork src={character.imageUrl} alt={character.name} />
                <strong>{character.name}</strong>
                <span>{character.role || character.description}</span>
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            className="button button--primary"
            disabled={pending}
            onClick={() => void start()}
          >
            Start story
          </button>
        )}
      </section>
    );

  const { session } = state;
  const scene = session.currentScene;
  if (!scene)
    return (
      <div className="reader-status">This journey has not started yet.</div>
    );
  const mediaSource = localPlaybackUrl(scene.playbackUrl);
  return (
    <article className="reader-scene">
      {mediaSource && <HlsVideo source={mediaSource} title={scene.title} />}
      <div className="reader-scene__copy">
        <span className="eyebrow">
          {scene.previewMode
            ? "DEVELOPMENT PREVIEW"
            : scene.sceneType.toUpperCase()}
        </span>
        <h1>
          {scene.isEnding ? scene.endingTitle || scene.title : scene.title}
        </h1>
        <p>
          {scene.isEnding
            ? scene.endingDescription || scene.description
            : scene.description}
        </p>
        {scene.decision && (
          <fieldset className="choice-list" disabled={pending}>
            <legend>{scene.decision.prompt}</legend>
            {scene.decision.choices.map((choice) => (
              <button
                type="button"
                className="choice-button"
                key={choice.id}
                onClick={() =>
                  void act({
                    action: "choose",
                    decisionId: scene.decision?.id ?? "",
                    choiceId: choice.id,
                  })
                }
              >
                {choice.text}
              </button>
            ))}
          </fieldset>
        )}
        {session.status === "completed" && (
          <button
            type="button"
            className="button button--secondary"
            disabled={pending}
            onClick={() => void act({ action: "restart" })}
          >
            Experience another path
          </button>
        )}
      </div>
    </article>
  );
}
