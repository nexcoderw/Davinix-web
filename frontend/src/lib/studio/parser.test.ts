import { describe, expect, it } from "vitest";
import {
  parseGenerationEstimate,
  parseGenerationJob,
  parseStudioProject,
} from "./parser";

describe("Studio response parsing", () => {
  it("preserves explicit mock and pricing metadata", () => {
    expect(
      parseGenerationEstimate({
        generation_type: "scene_video",
        scene_id: null,
        credit_cost: 0,
        available_credits: 12,
        reserved_credits: 0,
        provider_identifier: "mock-development",
        is_mock: true,
        generation_available: true,
        pricing_source: "development_mock_free",
        notice: "Development simulation only.",
        limits: {
          max_scene_duration_seconds: 30,
          max_active_jobs: 2,
          max_project_jobs: 50,
        },
      }),
    ).toMatchObject({
      isMock: true,
      creditCost: 0,
      providerIdentifier: "mock-development",
    });
  });

  it("keeps simulated provider output distinguishable from media", () => {
    expect(
      parseGenerationJob({
        id: "job-id",
        project_id: "project-id",
        scene_id: "scene-id",
        generation_type: "scene_video",
        status: "completed",
        provider_identifier: "mock-development",
        provider_output: { notice: "Development mock output." },
        credit_cost: 0,
        failure_reason: "",
        is_mock: true,
        created_at: "2026-10-21T00:00:00Z",
        completed_at: "2026-10-21T00:00:01Z",
      }),
    ).toMatchObject({
      isMock: true,
      providerOutput: { notice: "Development mock output." },
    });
  });

  it("rejects malformed project payloads", () => {
    expect(
      parseStudioProject({ id: "project-without-required-data" }),
    ).toBeNull();
  });
});
