import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Disclosure } from "./disclosure";

const Folding = () => {
  const [open, setOpen] = useState(true);
  return (
    <Disclosure
      title="Fog"
      open={open}
      onToggle={() => {
        setOpen(!open);
      }}
    >
      <input aria-label="inner" />
    </Disclosure>
  );
};

const body = () => screen.getByLabelText("inner").parentElement;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Disclosure", () => {
  it("folds at once under reduced motion", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
    }));
    render(<Folding />);
    await userEvent.click(screen.getByRole("button", { name: "Fog" }));
    expect(body()).not.toBeVisible();
  });

  it("ends up hidden when `Activity` interrupts a close", async () => {
    const view = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <Folding />
      </Activity>
    );
    const { rerender } = render(view("visible"));
    await userEvent.click(screen.getByRole("button", { name: "Fog" }));
    expect(body()).toHaveAttribute("inert");
    await act(async () => {
      rerender(view("hidden"));
    });
    rerender(view("visible"));
    await waitFor(() => {
      expect(body()).toHaveAttribute("hidden");
    });
    expect(body()).not.toHaveAttribute("inert");
  });
});
