import type { Metadata } from "next";
import { CommunityHub } from "@/components/platform/CommunityHub";
import { getPublicTextStories } from "@/lib/writing/api";

export const metadata: Metadata = { title: "Community" };
export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  try {
    return <CommunityHub stories={await getPublicTextStories()} />;
  } catch {
    return <CommunityHub stories={[]} />;
  }
}
