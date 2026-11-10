import type { Metadata } from "next";
import { AdminStoryPreview } from "@/components/admin/stories/AdminStoryPreview";

export const metadata: Metadata = { title: "Story Preview" };

export default async function AdminStoryPreviewPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  return <AdminStoryPreview storyId={(await params).storyId} />;
}
