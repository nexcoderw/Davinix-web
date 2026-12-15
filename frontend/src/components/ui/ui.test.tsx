import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { Card, CardBody } from "./Card";
import { TextField } from "./FormField";
import { InlineAlert } from "./Feedback";
import { Badge, Progress } from "./Status";

describe("shared UI components", () => {
  it("supports button variants, loading, and disabled behavior", () => {
    const onClick = () => undefined;
    render(
      <Button loading onClick={onClick} variant="secondary">
        Save
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    fireEvent.click(button);
  });

  it("associates field labels and validation messages", () => {
    render(
      <TextField
        id="email"
        label="Email address"
        error="Enter a valid email address"
      />,
    );
    const input = screen.getByRole("textbox", { name: "Email address" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "email-error");
    expect(screen.getByRole("alert")).toHaveTextContent("valid email");
  });

  it("exposes semantic card, status, alert, and progress primitives", () => {
    render(
      <Card>
        <CardBody>
          <Badge tone="success">Published</Badge>
          <InlineAlert title="Saved">Your changes are ready.</InlineAlert>
          <Progress value={42} label="Upload progress" />
        </CardBody>
      </Card>,
    );
    expect(screen.getByText("Published")).toBeVisible();
    expect(
      screen.getByRole("progressbar", { name: "Upload progress" }),
    ).toHaveAttribute("aria-valuenow", "42");
    expect(screen.getByText("Your changes are ready.")).toBeVisible();
  });
});
