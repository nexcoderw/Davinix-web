import { cinematicArtwork } from "@/components/catalog/cinematicArtwork";
import type {
  GenerationJob,
  StudioProject,
  StudioScene,
} from "@/lib/studio/types";
import { GenerationJobsPanel } from "./GenerationJobsPanel";

export function MovieEditorPanel({
  project,
  scenes,
  jobs,
  onJobs,
  onUseProposal,
}: {
  project: StudioProject;
  scenes: StudioScene[];
  jobs: GenerationJob[];
  onJobs: () => Promise<void>;
  onUseProposal: (proposal: string) => void;
}) {
  const readyScenes = scenes.filter(
    (scene) => scene.selectedMediaStatus === "ready",
  );
  return (
    <div className="movie-editor-stage">
      <section
        className="movie-editor-preview"
        aria-labelledby="movie-editor-title"
      >
        <div className="movie-editor-library">
          <strong>Media</strong>
          <div>
            {scenes.slice(0, 6).map((scene, index) => (
              <article key={scene.id}>
                <img src={cinematicArtwork(index)} alt="" />
                <span>{scene.title || `Scene ${scene.sceneNumber}`}</span>
              </article>
            ))}
          </div>
        </div>
        <div className="movie-editor-canvas">
          <img src={cinematicArtwork(0)} alt="" />
          <div className="movie-editor-controls">
            <span>▶</span>
            <span>00:00 / {project.estimatedDurationMinutes}:00</span>
            <i />
          </div>
        </div>
        <aside className="movie-editor-inspector">
          <strong id="movie-editor-title">Inspector</strong>
          <dl>
            <div>
              <dt>Project</dt>
              <dd>{project.title}</dd>
            </div>
            <div>
              <dt>Scenes</dt>
              <dd>{scenes.length}</dd>
            </div>
            <div>
              <dt>Media ready</dt>
              <dd>{readyScenes.length}</dd>
            </div>
            <div>
              <dt>Format</dt>
              <dd>{project.targetFormat}</dd>
            </div>
          </dl>
          <p>Only verified generated assets can appear in a final export.</p>
        </aside>
        <div className="movie-editor-timeline" aria-label="Project timeline">
          {scenes.map((scene, index) => (
            <span
              key={scene.id}
              style={{ flexGrow: Math.max(1, scene.durationTargetSeconds) }}
            >
              <img src={cinematicArtwork(index, 1)} alt="" />
              {scene.sceneNumber}. {scene.title || "Untitled"}
            </span>
          ))}
        </div>
      </section>
      <GenerationJobsPanel
        project={project}
        jobs={jobs}
        onJobs={onJobs}
        onUseProposal={onUseProposal}
      />
    </div>
  );
}
