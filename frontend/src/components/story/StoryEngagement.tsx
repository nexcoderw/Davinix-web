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
import { MediaArtwork } from "@/components/catalog/MediaArtwork";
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
  parent_id?: string | null;
  likes_count?: number;
  liked?: boolean;
  reply_count?: number;
}

interface StoryEngagementProps {
  storyId: string;
  storyTitle: string;
  storyCoverUrl?: string;
  ownerProfileId: string | null;
  ownerUserId: string | null;
  commentsInline?: boolean;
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
  storyCoverUrl = "",
  ownerProfileId,
  ownerUserId,
  commentsInline = false,
}: StoryEngagementProps) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [author, setAuthor] = useState<CreatorProfile | null>(null);
  const [isOwnStory, setIsOwnStory] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [replyTarget, setReplyTarget] = useState<string | null>(null);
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

  useEffect(() => {
    if (!commentsOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCommentsOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => commentBox.current?.focus(), 0);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [commentsOpen]);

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
        {
          method: "POST",
          ...jsonBody({
            content,
            ...(replyTarget ? { parent_id: replyTarget } : {}),
          }),
        },
      );
      setComments((current) => [created, ...current]);
      event.currentTarget.reset();
      setReplyTarget(null);
      setMessage("Comment posted.");
    } catch (reason) {
      setMessage(errorMessage(reason, "Your comment could not be posted."));
    } finally {
      setPending(false);
    }
  }

  async function toggleCommentLike(item: StoryComment) {
    try {
      const result = await platformRequest<{ count: number; liked: boolean }>(
        `story-comments/${item.id}/likes`,
        {
          method: item.liked ? "DELETE" : "POST",
          ...(item.liked ? {} : jsonBody({})),
        },
      );
      setComments((current) =>
        current.map((commentItem) =>
          commentItem.id === item.id
            ? { ...commentItem, likes_count: result.count, liked: result.liked }
            : commentItem,
        ),
      );
    } catch (reason) {
      setMessage(errorMessage(reason, "This comment could not be liked."));
    }
  }

  const commentsList = (
    <div className="story-comment-list">
      {comments.map((item) => (
        <article
          className={
            item.parent_id
              ? "story-comment story-comment--reply"
              : "story-comment"
          }
          key={item.id}
        >
          <MediaArtwork
            className="story-comment-list__avatar"
            src={item.author.avatar_url}
            alt=""
          />
          <div>
            <strong>{item.author.display_name || item.author.username}</strong>
            <p>{item.content}</p>
            <time dateTime={item.created_at}>
              {new Date(item.created_at).toLocaleDateString()}
            </time>
            <div className="story-comment__actions">
              <button
                className={item.liked ? "is-liked" : ""}
                type="button"
                onClick={() => void toggleCommentLike(item)}
                aria-label={`${item.liked ? "Unlike" : "Like"} comment`}
              >
                ♥ {item.likes_count ?? 0}
              </button>
              <button
                type="button"
                onClick={() => {
                  setReplyTarget(item.id);
                  commentBox.current?.focus();
                }}
              >
                Reply
              </button>
            </div>
          </div>
        </article>
      ))}
      {!comments.length ? (
        <p className="story-comments-empty">Be the first reader to comment.</p>
      ) : null}
    </div>
  );

  const commentComposer = (
    <form className="story-comment-form" onSubmit={comment}>
      <label className="sr-only" htmlFor={`story-comment-${storyId}`}>
        Add a comment
      </label>
      <textarea
        ref={commentBox}
        id={`story-comment-${storyId}`}
        name="content"
        maxLength={2000}
        rows={1}
        placeholder={replyTarget ? "Write a reply…" : "Add a comment…"}
      />
      {replyTarget ? (
        <button
          type="button"
          className="story-comment-form__cancel"
          onClick={() => setReplyTarget(null)}
        >
          Cancel reply
        </button>
      ) : null}
      <button
        className="button button--primary button--compact"
        disabled={pending}
      >
        {pending ? "Posting…" : "Post"}
      </button>
    </form>
  );

  const commentsPanel = (
    <>
      {commentsList}
      {commentComposer}
    </>
  );

  return (
    <section className="story-social" aria-label="Story engagement">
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
        <button
          type="button"
          onClick={() =>
            commentsInline ? commentBox.current?.focus() : setCommentsOpen(true)
          }
        >
          Comment{comments.length ? ` ${comments.length}` : ""}
        </button>
        {!isOwnStory && ownerUserId ? (
          <Link href={`/messages?recipient=${ownerUserId}`}>Message</Link>
        ) : null}
        <button type="button" onClick={() => void shareStory()}>
          Share
        </button>
      </div>
      {message ? (
        <p className="form-message" role="status">
          {message}
        </p>
      ) : null}
      {commentsInline ? (
        <div className="story-comments-inline">{commentsPanel}</div>
      ) : commentsOpen ? (
        <div className="story-comments-dialog" role="presentation">
          <button
            className="story-comments-dialog__backdrop"
            type="button"
            aria-label="Close comments"
            onClick={() => setCommentsOpen(false)}
          />
          <section
            className="story-comments-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-conversation-title"
          >
            <div className="story-comments-sheet__media">
              {storyCoverUrl ? (
                <MediaArtwork src={storyCoverUrl} alt={`${storyTitle} cover`} />
              ) : (
                <div aria-hidden="true">D</div>
              )}
            </div>
            <div className="story-comments-sheet__content">
              <header className="story-comments-sheet__header">
                <div className="story-comments-sheet__author">
                  <MediaArtwork
                    src={author?.avatar_url ?? ""}
                    alt={author?.display_name || author?.username || "Danivix"}
                  />
                  <div>
                    <strong>
                      {author?.display_name || author?.username || "Danivix"}
                    </strong>
                    {!isOwnStory && author ? (
                      <button
                        type="button"
                        onClick={() => void toggleFollow()}
                        disabled={pending}
                      >
                        {author.is_following ? "Following" : "Follow"}
                      </button>
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  className="story-comments-sheet__close"
                  aria-label="Close comments"
                  onClick={() => setCommentsOpen(false)}
                >
                  ×
                </button>
              </header>
              <div className="story-comments-sheet__title">
                <h2 id="story-conversation-title">Comments</h2>
                <span>{comments.length} comments</span>
              </div>
              {commentsList}
              <div className="story-comments-sheet__actions">
                <button
                  type="button"
                  className={liked ? "is-liked" : ""}
                  onClick={() => void toggleLike()}
                  disabled={pending}
                >
                  {liked ? "♥" : "♡"} {likeCount}
                </button>
                <button
                  type="button"
                  onClick={() => commentBox.current?.focus()}
                >
                  ◯
                </button>
                <button type="button" onClick={() => void shareStory()}>
                  ↗
                </button>
              </div>
              {commentComposer}
            </div>
          </section>
        </div>
      ) : null}
    </section>
  );
}
