import type { Metadata } from "next";
import { CreatorProfileView } from "@/components/platform/CreatorProfileView";

export const metadata: Metadata = { title: "Creator profile" };

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  return <CreatorProfileView profileId={profileId} />;
}
