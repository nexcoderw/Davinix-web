import { render, screen } from "@testing-library/react";

import { App } from "./App";

describe("App", () => {
  it("renders the cinematic web foundation", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: "Cinematic stories, built for every screen.",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Web foundation ready",
    );
  });
});
