import { expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import { ShortcutMethod } from "./shortcut-method";

it("shows the emoji in catalog comments as plain symbols and words", () => {
  const shortcut = { title: "Navigate", sequence: [] };
  const { rerender } = render(
    <ShortcutMethod
      shortcut={{ ...shortcut, comment: "Use \u2B06\uFE0F and \u2B07\uFE0F" }}
    />,
  );
  expect(screen.getByText("Use ↑ and ↓")).toBeTruthy();
  rerender(<ShortcutMethod shortcut={{ ...shortcut, comment: "\u{1F3A4}" }} />);
  expect(screen.getByText("Microphone key")).toBeTruthy();
});
