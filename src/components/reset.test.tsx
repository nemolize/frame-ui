import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { controlStyles } from "../control-styles";
import { Segmented, Select, Slider, Toggle } from "../index";

describe("default value", () => {
  const parts = (changed: boolean, disabled = false) => {
    const onChange = vi.fn();
    render(
      <>
        <Slider
          label="Exposure"
          value={changed ? 2 : 1}
          defaultValue={1}
          min={0}
          max={4}
          step={1}
          format={(v) => `${v} EV`}
          disabled={disabled}
          onChange={onChange}
        />
        <Toggle
          label="Bloom"
          checked={changed}
          defaultValue={false}
          disabled={disabled}
          onChange={onChange}
        />
        <Segmented
          label="Mode"
          value={changed ? "off" : "on"}
          defaultValue="on"
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
          ]}
          disabled={disabled}
          onChange={onChange}
        />
        <Select
          label="Scene"
          value={changed ? "b" : "a"}
          defaultValue="a"
          options={[
            { value: "a", label: "Alpha" },
            { value: "b", label: "Beta" },
          ]}
          disabled={disabled}
          onChange={onChange}
        />
      </>,
    );
    return onChange;
  };
  const names = ["Exposure", "Bloom", "Mode", "Scene"];
  const reset = (name: string) =>
    screen.getByRole("button", { name: `Reset ${name}` });

  it.each([
    ["Exposure", 1],
    ["Bloom", false],
    ["Mode", "on"],
    ["Scene", "a"],
  ])("resets %s to its default", async (name, value) => {
    const onChange = parts(true);
    await userEvent.click(reset(name));
    expect(onChange.mock.calls).toEqual([[value]]);
  });

  it.each([
    ["a changed", true, false],
    ["an unchanged", false, false],
    ["a disabled", true, true],
  ])("marks only an enabled change: %s part", (_, changed, disabled) => {
    parts(changed, disabled);
    const amber = changed && !disabled;
    for (const label of names) {
      const marked = screen.getByText(label).closest(".text-sm");
      expect(marked?.classList.contains("text-amber-400")).toBe(amber);
      expect(reset(label).classList.contains("invisible")).toBe(!amber);
      expect(reset(label)).toHaveClass(controlStyles.focus);
    }
    const value = screen.getByText(changed ? "2 EV" : "1 EV");
    expect(value.classList.contains("text-amber-400")).toBe(amber);
  });

  it("focuses the first option when the default is not listed", async () => {
    render(
      <Segmented<string>
        label="Mode"
        value="off"
        defaultValue="gone"
        options={[
          { value: "on", label: "On" },
          { value: "off", label: "Off" },
        ]}
        onChange={() => {}}
      />,
    );
    await userEvent.click(reset("Mode"));
    expect(screen.getByRole("radio", { name: "On" })).toHaveFocus();
  });

  it("adds no button without a default, and takes its name", () => {
    render(
      <>
        <Toggle label="Fog" checked onChange={() => {}} />
        <Toggle
          label="Bloom"
          checked
          defaultValue={false}
          resetLabel="Restore"
          onChange={() => {}}
        />
      </>,
    );
    expect(screen.getAllByRole("button")).toEqual([
      screen.getByRole("button", { name: "Restore" }),
    ]);
  });
});
