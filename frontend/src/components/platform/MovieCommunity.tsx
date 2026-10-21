"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type {
  MovieComment,
  MovieReview,
  ReviewPage,
} from "@/lib/platform/types";

function authorName(value: { display_name: string; username: string }): string {
  return value.display_name || value.username;
}

export function MovieCommunity({ movieId }: { movieId: string }) {
  const [comments, setComments] = useState<MovieComment[]>([]);
  const [reviews, setReviews] = useState<MovieReview[]>([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    try {
      const [commentPage, reviewPage] = await Promise.all([
        platformRequest<unknown>(`movies/${movieId}/comments?page_size=50`),
        platformRequest<ReviewPage>(`movies/${movieId}/reviews?page_size=50`),
      ]);
      setComments(resultList<MovieComment>(commentPage));
      setReviews(resultList<MovieReview>(reviewPage));
      setAverage(Number(reviewPage.average_rating) || 0);
      setCount(Number(reviewPage.rating_count) || 0);
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Community activity could not be loaded.",
      );
    }
  }, [movieId]);

  useEffect(() => void load(), [load]);

  async function submitComment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const content = String(form.get("content") ?? "").trim();
    if (!content) return;
    setPending(true);
    setError("");
    try {
      await platformRequest(`movies/${movieId}/comments`, {
        method: "POST",
        ...jsonBody({ content }),
      });
      event.currentTarget.reset();
      await load();
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Your comment could not be posted.",
      );
    } finally {
      setPending(false);
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      await platformRequest(`movies/${movieId}/reviews`, {
        method: "POST",
        ...jsonBody({
          rating: Number(form.get("rating")),
          review_text: String(form.get("review_text") ?? "").trim(),
        }),
      });
      event.currentTarget.reset();
      await load();
    } catch (reason) {
      setError(
        reason instanceof PlatformError
          ? reason.message
          : "Your review could not be saved.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="platform-page platform-page--narrow">
      <header className="platform-hero platform-hero--compact">
        <Link className="text-link" href={`/movies/${movieId}`}>
          ← Movie details
        </Link>
        <span className="eyebrow">COMMUNITY</span>
        <h1>Comments & reviews</h1>
        <p>
          {count
            ? `${average.toFixed(1)} out of 5 from ${count} ratings.`
            : "Be the first to review this movie."}
        </p>
      </header>
      {error ? (
        <div className="form-error" role="alert">
          {error}
        </div>
      ) : null}
      <div className="community-columns">
        <section className="platform-panel" aria-labelledby="comments-heading">
          <h2 id="comments-heading">Comments ({comments.length})</h2>
          <form className="inline-composer" onSubmit={submitComment}>
            <label htmlFor="comment">Join the conversation</label>
            <textarea
              id="comment"
              name="content"
              maxLength={2000}
              required
              rows={3}
            />
            <button className="button button--primary" disabled={pending}>
              Post comment
            </button>
          </form>
          <div className="community-list">
            {comments.map((comment) => (
              <article key={comment.id}>
                <strong>{authorName(comment.author)}</strong>
                <time>{new Date(comment.created_at).toLocaleDateString()}</time>
                <p>{comment.content}</p>
                {comment.reply_count ? (
                  <span>{comment.reply_count} replies</span>
                ) : null}
              </article>
            ))}
            {!comments.length ? (
              <div className="platform-empty">No comments yet.</div>
            ) : null}
          </div>
        </section>
        <section className="platform-panel" aria-labelledby="reviews-heading">
          <h2 id="reviews-heading">Ratings & reviews</h2>
          <form className="inline-composer" onSubmit={submitReview}>
            <label htmlFor="rating">Your rating</label>
            <select id="rating" name="rating" defaultValue="5">
              {[5, 4, 3, 2, 1].map((rating) => (
                <option value={rating} key={rating}>
                  {rating} star{rating === 1 ? "" : "s"}
                </option>
              ))}
            </select>
            <label htmlFor="review-text">Your review</label>
            <textarea
              id="review-text"
              name="review_text"
              maxLength={4000}
              rows={4}
            />
            <button className="button button--primary" disabled={pending}>
              Save review
            </button>
          </form>
          <div className="community-list">
            {reviews.map((review) => (
              <article key={review.id}>
                <strong>
                  {authorName(review.author)} · {review.rating}/5
                </strong>
                <time>{new Date(review.created_at).toLocaleDateString()}</time>
                <p>{review.review_text || "Rating only"}</p>
              </article>
            ))}
            {!reviews.length ? (
              <div className="platform-empty">No reviews yet.</div>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
