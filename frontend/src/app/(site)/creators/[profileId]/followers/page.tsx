import { FollowConnections } from "@/components/platform/FollowConnections";

export default async function FollowersPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  return <FollowConnections profileId={profileId} kind="followers" />;
}
