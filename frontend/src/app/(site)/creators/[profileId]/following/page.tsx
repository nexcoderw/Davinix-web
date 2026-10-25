import { FollowConnections } from "@/components/platform/FollowConnections";

export default async function FollowingPage({
  params,
}: {
  params: Promise<{ profileId: string }>;
}) {
  const { profileId } = await params;
  return <FollowConnections profileId={profileId} kind="following" />;
}
