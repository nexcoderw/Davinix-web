import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagesHub } from "@/components/platform/MessagesHub";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <main className="messages-page">
          <div className="platform-state">Opening messages…</div>
        </main>
      }
    >
      <MessagesHub />
    </Suspense>
  );
}
