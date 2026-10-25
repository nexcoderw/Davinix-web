import type { Metadata } from "next";
import { AdminOperationsHub } from "@/components/platform/AdminOperationsHub";

export const metadata: Metadata = { title: "Operations" };

export default function AdminPage() {
  return <AdminOperationsHub />;
}
