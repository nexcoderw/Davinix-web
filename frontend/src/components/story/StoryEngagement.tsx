"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { browserCurrentUser } from "@/lib/auth/client";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { CreatorProfile, PublicAuthor } from "@/lib/platform/types";

interface StoryComment {
  id: string;
  author: PublicAuthor;
  content: string;
  created_at: string;
}

interface StoryEngagementProps {
  storyId: string;
  storyTitle: string;
  ownerProfileId: string | null;
  ownerUserId: string | null;
}

function errorMessage(reason: unknown, fallback: string): string {
  return reason instanceof PlatformError ? reason.message : fallback;
}

async function copyLink(url: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(url);
    return;
  }
  const value = document.createElement("textarea");
  value.value = url;
  value.style.position = "fixed";
  value.style.opacity = "0";
  document.body.append(value);
  value.select();
  document.execCommand("copy");
  value.remove();
}

export function StoryEngagement({
  storyId,
  storyTitle,
  ownerProfileId,
  ownerUserId,
}: StoryEngagementProps) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [author, setAuthor] = useState<CreatorProfile | null>(null);
  const [isOwnStory, setIsOwnStory] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const commentBox = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(async () => {
    try {
      const [likes, commentPage, authorProfile, viewer] = await Promise.all([
        platformRequest<{ count: number; liked: boolean }>(
          `stories/${storyId}/likes`,
        ),
        platformRequest<unknown>(`stories/${storyId}/comments?page_size=50`),
        ownerProfileId
          ? platformRequest<CreatorProfile>(`creators/${ownerProfileId}`)
          : Promise.resolve(null),
        browserCurrentUser().catch(() => null),
      ]);
      setLikeCount(likes.count);
      setLiked(likes.liked);
      setComments(resultList<StoryComment>(commentPage));
      setAuthor(authorProfile);
      setIsOwnStory(Boolean(viewer && viewer.id === ownerUserId));
    } catch (reason) {
      setMessage(
        errorMessage(reason, "Story reactions are temporarily unavailable."),
      );
    }
  }, [ownerProfileId, ownerUserId, storyId]);

  useEffect(() => void load(), [load]);

  async function toggleLike() {
    setPending(true);
    setMessage("");
    try {
      const result = await platformRequest<{ count: number; liked: boolean }>(
        `stories/${storyId}/likes`,
        { method: liked ? "DELETE" : "POST", ...(liked ? {} : jsonBody({})) },
      );
      setLikeCount(result.count);
      setLiked(result.liked);
    } catch (reason) {
      setMessage(errorMessage(reason, "This story could not be liked."));
    } finally {
      setPending(false);
    }
  }

  async function toggleFollow() {
    if (!author) return;
    setPending(true);
    setMessage("");
    try {
      await platformRequest<void>(`creators/${author.id}/follow`, {
        method: author.is_following ? "DELETE" : "POST",
        ...(author.is_following ? {} : jsonBody({})),
      });
      setAuthor({
        ...author,
        is_following: !author.is_following,
        follower_count: Math.max(
          0,
          author.follower_count + (author.is_following ? -1 : 1),
        ),
      });
    } catch (reason) {
      setMessage(errorMessage(reason, "Follow status could not be changed."));
    } finally {
      setPending(false);
    }
  }

  async function shareStory() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: storyTitle, url });
        setMessage("Story shared.");
      } else {
        await copyLink(url);
        setMessage("Story link copied.");
      }
    } catch (reason) {
      if ((reason as { name?: string }).name !== "AbortError") {
        setMessage("The story link could not be shared.");
      }
    }
  }

  async function comment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const content = String(form.get("content") ?? "").trim();
    if (!content) return;
    setPending(true);
    setMessage("");
    try {
      const created = await platformRequest<StoryComment>(
        `stories/${storyId}/comments`,
        { method: "POST", ...jsonBody({ content }) },
      );
      setComments((current) => [created, ...current]);
      event.currentTarget.reset();
      setMessage("Comment posted.");
    } catch (reason) {
      setMessage(errorMessage(reason, "Your comment could not be posted."));
    } finally {
      setPending(false);
    }
  }

  return (
    <section
      className="story-social"
      aria-labelledby="story-conversation-title"
    >
      <div className="story-social__actions" aria-label="Story actions">
        <button
          type="button"
          className={liked ? "is-liked" : ""}
          disabled={pending}
          onClick={() => void toggleLike()}
        >
          {liked ? "♥" : "♡"} {likeCount} {likeCount === 1 ? "like" : "likes"}
        </button>
        {!isOwnStory && author ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => void toggleFollow()}
          >
            {author.is_following ? "Following" : "Follow"}
          </button>
        ) : null}
        <button type="button" onClick={() => commentBox.current?.focus()}>
          Comment
        </button>
        {!isOwnStory && ownerUserId ? (
          <Link href={`/messages?recipient=${ownerUserId}`}>Message</Link>
        ) : null}
        <button type="button" onClick={() => void shareStory()}>
          Share
        </button>
      </div>
      <h2 id="story-conversation-title">Reader conversation</h2>
      <form className="story-comment-form" onSubmit={comment}>
        <label htmlFor={`story-comment-${storyId}`}>
          Share what this story made you think or feel
        </label>
        <textarea
          ref={commentBox}
          id={`story-comment-${storyId}`}
          name="content"
          maxLength={2000}
          rows={3}
        />
        <button
          className="button button--primary button--compact"
          disabled={pending}
        >
          Comment
        </button>
      </form>
      {message ? (
        <p className="form-message" role="status">
          {message}
        </p>
      ) : null}
      <div className="story-comment-list">
        {comments.map((item) => (
          <article key={item.id}>
            <strong>{item.author.display_name || item.author.username}</strong>
            <time dateTime={item.created_at}>
              {new Date(item.created_at).toLocaleDateString()}
            </time>
            <p>{item.content}</p>
          </article>
        ))}
        {!comments.length ? <p>Be the first reader to comment.</p> : null}
      </div>
    </section>
  );
}
