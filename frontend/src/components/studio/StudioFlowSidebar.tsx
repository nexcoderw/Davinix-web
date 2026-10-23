import Link from "next/link";
import { Icon } from "@/components/icons/Icon";
import { studioStageHref, type WorkspaceStage } from "./studioRoutes";

export type StudioStage = "new" | WorkspaceStage;

const stages: Array<{
  id: WorkspaceStage;
  label: string;
  icon: "film" | "user" | "library" | "play" | "bookmark";
}> = [
  { id: "script", label: "Script Editor", icon: "film" },
  { id: "characters", label: "Character Builder", icon: "user" },
  { id: "scenes", label: "Scene Editor", icon: "library" },
  { id: "movie", label: "Movie Editor", icon: "play" },
  { id: "publish", label: "Publish Movie", icon: "bookmark" },
];

export function StudioFlowSidebar({
  active,
  projectId,
}: {
  active: StudioStage;
  projectId?: string;
}) {
  return (
    <aside className="studio-flow-sidebar" aria-label="AI Studio workflow">
      <div>
        <strong>AI Studio</strong>
        <nav>
          <Link
            href="/studio/new"
            aria-current={active === "new" ? "step" : undefined}
          >
            <Icon name="sparkles" /> New Project
          </Link>
          {stages.map((stage) =>
            projectId ? (
              <Link
                aria-current={active === stage.id ? "step" : undefined}
                href={studioStageHref(projectId, stage.id)}
                key={stage.id}
              >
                <Icon name={stage.icon} /> {stage.label}
              </Link>
            ) : (
              <span aria-disabled="true" key={stage.id}>
                <Icon name={stage.icon} /> {stage.label}
              </span>
            ),
          )}
        </nav>
      </div>
      <Link className="studio-flow-back" href="/studio">
        ← Back to projects
      </Link>
    </aside>
  );
}
