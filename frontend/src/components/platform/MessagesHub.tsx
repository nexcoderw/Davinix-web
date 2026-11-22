"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  jsonBody,
  platformRequest,
  PlatformError,
  resultList,
} from "@/lib/platform/client";
import type { DirectConversation, DirectMessage } from "@/lib/platform/types";

export function MessagesHub() {
  const search = useSearchParams();
  const [conversations, setConversations] = useState<DirectConversation[]>([]);
  const [active, setActive] = useState<DirectConversation | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [status, setStatus] = useState("Loading conversations…");
  const [sending, setSending] = useState(false);

  const open = useCallback(async (conversation: DirectConversation) => {
    setActive(conversation);
    const page = await platformRequest<unknown>(
      `me/conversations/${conversation.id}/messages?page_size=50`,
    );
    setMessages(resultList<DirectMessage>(page));
  }, []);

  const load = useCallback(async () => {
    try {
      const recipient = search.get("recipient");
      let created: DirectConversation | null = null;
      if (recipient) {
        created = await platformRequest<DirectConversation>(
          "me/conversations",
          {
            method: "POST",
            ...jsonBody({ recipient_id: recipient }),
          },
        );
      }
      const page = await platformRequest<unknown>(
        "me/conversations?page_size=50",
      );
      const items = resultList<DirectConversation>(page);
      setConversations(items);
      const selected = created ?? items[0] ?? null;
      if (selected) await open(selected);
      setStatus(items.length || created ? "" : "No conversations yet.");
    } catch (reason) {
      setStatus(
        reason instanceof PlatformError
          ? reason.status === 401
            ? "Your session expired. Refresh the page or sign in again."
            : reason.message
          : "Messages are temporarily unavailable.",
      );
    }
  }, [open, search]);

  useEffect(() => void load(), [load]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!active || sending) return;
    const form = new FormData(event.currentTarget);
    const content = String(form.get("content") ?? "").trim();
    if (!content) return;
    setSending(true);
    try {
      const message = await platformRequest<DirectMessage>(
        `me/conversations/${active.id}/messages`,
        { method: "POST", ...jsonBody({ content }) },
      );
      setMessages((current) => [...current, message]);
      event.currentTarget.reset();
      setStatus("");
    } catch (reason) {
      setStatus(
        reason instanceof PlatformError
          ? reason.message
          : "Your message could not be sent.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="messages-page">
      <header>
        <span className="eyebrow">PRIVATE CONVERSATIONS</span>
        <h1>Messages</h1>
        <p>Talk directly with writers and readers you meet through stories.</p>
      </header>
      <div className="messages-layout">
        <aside aria-label="Conversations">
          {conversations.map((conversation) => (
            <button
              className={active?.id === conversation.id ? "is-active" : ""}
              key={conversation.id}
              onClick={() => void open(conversation)}
            >
              <strong>
                {conversation.other_member.display_name ||
                  conversation.other_member.username}
              </strong>
              <span>
                {conversation.last_message?.content || "Start a conversation"}
              </span>
            </button>
          ))}
          {status ? <p>{status}</p> : null}
        </aside>
        <section className="message-thread" aria-live="polite">
          {active ? (
            <>
              <h2>
                {active.other_member.display_name ||
                  active.other_member.username}
              </h2>
              <div className="message-thread__list">
                {messages.map((message) => (
                  <article key={message.id}>
                    <strong>
                      {message.sender.display_name || message.sender.username}
                    </strong>
                    <p>{message.content}</p>
                    <time dateTime={message.created_at}>
                      {new Date(message.created_at).toLocaleString()}
                    </time>
                  </article>
                ))}
              </div>
              <form onSubmit={send}>
                <label className="sr-only" htmlFor="direct-message">
                  Message
                </label>
                <textarea
                  id="direct-message"
                  name="content"
                  rows={2}
                  maxLength={4000}
                />
                <button className="button button--primary" disabled={sending}>
                  {sending ? "Sending…" : "Send"}
                </button>
              </form>
            </>
          ) : (
            <div className="platform-state">
              Choose a profile and select Message to begin.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
