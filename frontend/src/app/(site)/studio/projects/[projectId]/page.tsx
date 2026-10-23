import { redirect } from "next/navigation";
import { studioStageHref } from "@/components/studio/studioRoutes";

export default async function StudioProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  redirect(studioStageHref((await params).projectId, "script"));
}
