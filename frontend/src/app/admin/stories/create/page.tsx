import type { Metadata } from "next";
import { AdminStoryEditor } from "@/components/admin/stories/AdminStoryEditor";

export const metadata: Metadata = { title: "Create Story" };

export default function AdminCreateStoryPage() {
  return <AdminStoryEditor />;
}
