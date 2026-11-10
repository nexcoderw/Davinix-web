import type { Metadata } from "next";
import { AdminStoryManager } from "@/components/admin/stories/AdminStoryManager";

export const metadata: Metadata = { title: "Story Management" };

export default function AdminStoriesPage() {
  return <AdminStoryManager />;
}
