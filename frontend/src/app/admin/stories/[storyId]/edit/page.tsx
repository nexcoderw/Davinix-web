import type { Metadata } from "next";
import { AdminStoryEditor } from "@/components/admin/stories/AdminStoryEditor";

export const metadata: Metadata = { title: "Edit Story" };

export default async function AdminEditStoryPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  return <AdminStoryEditor storyId={(await params).storyId} />;
}
