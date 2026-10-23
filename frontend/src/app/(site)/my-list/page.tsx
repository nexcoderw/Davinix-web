import type { Metadata } from "next";
import { LibraryHub } from "@/components/platform/LibraryHub";

export const metadata: Metadata = { title: "My List" };

export default function MyListPage() {
  return <LibraryHub view="watchlist" />;
}
