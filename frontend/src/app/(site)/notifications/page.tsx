import type { Metadata } from "next";
import { NotificationsCenter } from "@/components/platform/NotificationsCenter";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return <NotificationsCenter />;
}
