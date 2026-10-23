import type { Metadata } from "next";
import { LibraryHub } from "@/components/platform/LibraryHub";

export const metadata: Metadata = { title: "Watch History" };

export default function WatchHistoryPage() {
  return <LibraryHub view="history" />;
}
