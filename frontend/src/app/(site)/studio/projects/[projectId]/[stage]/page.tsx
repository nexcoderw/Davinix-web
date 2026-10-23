import { notFound } from "next/navigation";
import { StudioWorkspace } from "@/components/studio/StudioWorkspace";
import { studioStageFromSlug } from "@/components/studio/studioRoutes";

export default async function StudioStagePage({
  params,
}: {
  params: Promise<{ projectId: string; stage: string }>;
}) {
  const { projectId, stage: stageSlug } = await params;
  const stage = studioStageFromSlug(stageSlug);
  if (!stage) notFound();
  return <StudioWorkspace projectId={projectId} stage={stage} />;
}
