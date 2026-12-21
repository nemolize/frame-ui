import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Section, Segmented, Select, Slider, Toggle } from "../index";

describe("Slider", () => {
  it("shows the shown value while the track keeps the raw value", () => {
    render(
      <Slider
        label="Exposure"
        value={2}
        shown={0.5}
        min={0}
        max={4}
        step={0.1}
        format={(v) => `${v} EV`}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("slider")).toHaveValue("2");
    expect(screen.getByText("0.5 EV")).toBeInTheDocument();
  });

  it('accepts step="any" and reports numbers', () => {
    const onChange = vi.fn();
    render(
      <Slider
        label="Scale"
        value={1}
        min={0}
        max={2}
        step="any"
        format={String}
        onChange={onChange}
      />,
    );
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("step", "any");
    fireEvent.change(slider, { target: { value: "1.25" } });
    expect(onChange).toHaveBeenCalledWith(1.25);
  });

  it("disables the input", () => {
    render(
      <Slider
        label="Scale"
        value={1}
        min={0}
        max={2}
        step={1}
        format={String}
        disabled
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("slider")).toBeDisabled();
  });
});

describe("Toggle", () => {
  it("reports the new checked state", async () => {
    const onChange = vi.fn();
    render(<Toggle label="Joysticks" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Joysticks" }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe("Segmented", () => {
  const options = [
    { value: "off", label: "Off" },
    { value: "fxaa", label: "FXAA" },
  ] as const;

  it("is a radiogroup whose radios mirror the value", () => {
    render(
      <Segmented
        label="Anti-aliasing"
        value="fxaa"
        options={options}
        onChange={() => {}}
      />,
    );
    expect(
      screen.getByRole("radiogroup", { name: "Anti-aliasing" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "FXAA" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Off" })).not.toBeChecked();
  });

  it("reports the clicked option", async () => {
    const onChange = vi.fn();
    render(
      <Segmented
        label="Anti-aliasing"
        value="off"
        options={options}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "FXAA" }));
    expect(onChange).toHaveBeenCalledWith("fxaa");
  });
});

describe("disabled", () => {
  it("does not report a click on a disabled Segmented radio", async () => {
    const onChange = vi.fn();
    render(
      <Segmented
        label="AA"
        value="off"
        disabled
        options={[
          { value: "off", label: "Off" },
          { value: "fxaa", label: "FXAA" },
        ]}
        onChange={onChange}
      />,
    );
    await userEvent.click(screen.getByRole("radio", { name: "FXAA" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: "FXAA" })).toBeDisabled();
  });

  it("disables the Select", () => {
    render(
      <Select
        label="Scene"
        value="a"
        disabled
        options={[{ value: "a", label: "Alpha" }]}
        onChange={() => {}}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Scene" })).toBeDisabled();
  });
});

describe("Select", () => {
  it("names the select by its label alone and reports the option", async () => {
    const onChange = vi.fn();
    render(
      <Select
        label="Scene"
        value="a"
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        onChange={onChange}
      />,
    );
    const select = screen.getByRole("combobox", { name: "Scene" });
    await userEvent.selectOptions(select, "b");
    expect(onChange).toHaveBeenCalledWith("b");
  });
});

describe("Section", () => {
  const Harness = () => {
    const [open, setOpen] = useState(true);
    return (
      <Section
        title="Fog"
        open={open}
        onToggle={() => {
          setOpen(!open);
        }}
        action={<button type="button">Pin</button>}
      >
        <input aria-label="inner" />
      </Section>
    );
  };

  it("hides the body without unmounting it", async () => {
    render(<Harness />);
    const inner = screen.getByLabelText("inner");
    const toggle = screen.getByRole("button", { name: "Fog" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(inner).toBeInTheDocument();
    expect(inner).not.toBeVisible();
  });

  it("keeps the action outside the toggle button", () => {
    render(<Harness />);
    expect(screen.getByRole("button", { name: "Pin" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Fog" })).toBeInTheDocument();
  });
});
