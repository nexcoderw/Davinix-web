import { StudioWorkspace } from "@/components/studio/StudioWorkspace";

export default async function StudioProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  return <StudioWorkspace projectId={(await params).projectId} />;
}
