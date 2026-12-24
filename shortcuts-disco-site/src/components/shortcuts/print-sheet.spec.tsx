import { describe, expect, it } from "@jest/globals";
import { act, render, screen } from "@testing-library/react";
import { PrintSheet, splitIntoColumns, usePrintSheet } from "./print-sheet";

const section = (title: string, count: number) => ({
  title,
  hotkeys: Array.from({ length: count }, (_, index) => ({
    title: `${title} ${index}`,
    sequence: [{ base: "k", modifiers: [] }],
  })),
});

function Page() {
  return usePrintSheet() ? (
    <PrintSheet sections={[section("Tabs", 2)]} />
  ) : null;
}

describe("print sheet", () => {
  it("fills the shortest column next and keeps the section order", () => {
    const titles = splitIntoColumns([
      section("A", 9),
      section("B", 1),
      section("C", 2),
      section("D", 1),
    ]).map((column) => column.map(({ title }) => title));
    expect(titles).toEqual([["A"], ["B", "D"], ["C"]]);
  });

  it("is ready as soon as printing starts and stays after it ends", () => {
    render(<Page />);
    expect(screen.queryByTestId("print-sheet")).toBeNull();
    act(() => {
      window.dispatchEvent(new Event("beforeprint"));
    });
    expect(screen.getByText("Tabs 1")).toBeTruthy();
    act(() => {
      window.dispatchEvent(new Event("afterprint"));
    });
    expect(screen.getByTestId("print-sheet")).toBeTruthy();
  });
});
