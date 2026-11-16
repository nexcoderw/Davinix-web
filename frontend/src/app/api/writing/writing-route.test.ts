import { describe, expect, it } from "vitest";
import { storyBody } from "./[...path]/route";

const stableId = "123e4567-e89b-42d3-a456-426614174000";

describe("writing BFF payloads", () => {
  it("keeps managed cover locations out of draft saves", () => {
    expect(
      storyBody(
        {
          title: "The Paper Kingdom",
          synopsis: "A complete synopsis.",
          genreId: null,
          coverUrl: `/api/writing/stories/${stableId}/cover-file`,
        },
        false,
      ),
    ).toEqual({
      title: "The Paper Kingdom",
      synopsis: "A complete synopsis.",
      genre_id: null,
    });
  });

  it("requires a stable request id when creating a draft", () => {
    expect(
      storyBody(
        {
          title: "The Paper Kingdom",
          synopsis: "A complete synopsis.",
          genreId: null,
          coverUrl: "",
          clientRequestId: stableId,
        },
        true,
      ),
    ).toEqual({
      title: "The Paper Kingdom",
      synopsis: "A complete synopsis.",
      genre_id: null,
      client_request_id: stableId,
    });
  });
});
