import Link from "next/link";
import { Icon } from "@/components/icons/Icon";

export type StudioStage =
  "new" | "script" | "characters" | "scenes" | "movie" | "publish";

const stages: Array<{
  id: Exclude<StudioStage, "new">;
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
  onSelect,
}: {
  active: StudioStage;
  projectId?: string;
  onSelect?: (stage: Exclude<StudioStage, "new">) => void;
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
            projectId && onSelect ? (
              <button
                aria-current={active === stage.id ? "step" : undefined}
                key={stage.id}
                onClick={() => onSelect(stage.id)}
                type="button"
              >
                <Icon name={stage.icon} /> {stage.label}
              </button>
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
