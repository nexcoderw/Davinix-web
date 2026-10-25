import type { Metadata } from "next";
import { LibraryHub } from "@/components/platform/LibraryHub";

export const metadata: Metadata = { title: "My Library" };

export default function LibraryPage() {
  return <LibraryHub />;
}
