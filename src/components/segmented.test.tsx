import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Segmented } from "../index";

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

  const three = [...options, { value: "smaa", label: "SMAA" }] as const;
  type Mode = (typeof three)[number]["value"];

  const renderBetweenButtons = (
    initial: Mode,
    { applies = true }: { applies?: boolean } = {},
  ) => {
    const onChange = vi.fn();
    const Harness = () => {
      const [value, setValue] = useState<Mode>(initial);
      return (
        <>
          <button type="button">Before</button>
          <Segmented
            label="Anti-aliasing"
            value={value}
            options={three}
            onChange={(next) => {
              onChange(next);
              if (applies) setValue(next);
            }}
          />
          <button type="button">After</button>
        </>
      );
    };
    render(<Harness />);
    return onChange;
  };

  const radio = (name: string) => screen.getByRole("radio", { name });
  const button = (name: string) => screen.getByRole("button", { name });

  it("is entered at the selected option and left with one Tab", async () => {
    const user = userEvent.setup();
    renderBetweenButtons("fxaa");

    await user.tab();
    await user.tab();
    expect(radio("FXAA")).toHaveFocus();
    await user.tab();
    expect(button("After")).toHaveFocus();
    await user.tab({ shift: true });
    expect(radio("FXAA")).toHaveFocus();
    await user.tab({ shift: true });
    expect(button("Before")).toHaveFocus();
  });

  it("moves focus and selection with the arrows, wrapping at both ends", async () => {
    const user = userEvent.setup();
    const onChange = renderBetweenButtons("fxaa");
    await user.tab();
    await user.tab();

    for (const [key, name] of [
      ["ArrowRight", "SMAA"],
      ["ArrowRight", "Off"],
      ["ArrowLeft", "SMAA"],
      ["ArrowDown", "Off"],
      ["ArrowDown", "FXAA"],
      ["ArrowUp", "Off"],
    ] as const) {
      await user.keyboard(`{${key}}`);
      expect(radio(name)).toHaveFocus();
      expect(radio(name)).toBeChecked();
    }
    expect(onChange.mock.calls).toEqual([
      ["smaa"],
      ["off"],
      ["smaa"],
      ["off"],
      ["fxaa"],
      ["off"],
    ]);

    await user.tab();
    expect(button("After")).toHaveFocus();
  });

  it("is left with one Tab when the parent keeps the old value", async () => {
    const user = userEvent.setup();
    const onChange = renderBetweenButtons("fxaa", { applies: false });
    await user.tab();
    await user.tab();

    await user.keyboard("{ArrowLeft}");
    expect(onChange).toHaveBeenCalledWith("off");
    expect(radio("FXAA")).toBeChecked();
    await user.tab();
    expect(button("After")).toHaveFocus();
    await user.tab({ shift: true });
    expect(radio("FXAA")).toHaveFocus();
  });

  it("is entered at the selected option after the focused one is removed and restored", async () => {
    const user = userEvent.setup();
    const group = (value: Mode, shown: readonly (typeof three)[number][]) => (
      <Segmented
        label="Anti-aliasing"
        value={value}
        options={shown}
        onChange={() => {}}
      />
    );
    const { rerender } = render(group("fxaa", three));
    await user.tab();
    rerender(group("off", [three[0], three[2]]));
    rerender(group("off", three));
    await user.tab();
    expect(radio("Off")).toHaveFocus();
  });

  it("leaves modified arrows to the browser", async () => {
    const user = userEvent.setup();
    const onChange = renderBetweenButtons("fxaa");
    await user.tab();
    await user.tab();

    for (const modifier of ["Alt", "Control", "Meta", "Shift"]) {
      await user.keyboard(`{${modifier}>}{ArrowRight}{/${modifier}}`);
    }
    expect(radio("FXAA")).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("is entered at the first option when the value matches none", async () => {
    render(
      <Segmented<string>
        label="Anti-aliasing"
        value="msaa"
        options={three}
        onChange={() => {}}
      />,
    );
    await userEvent.tab();
    expect(radio("Off")).toHaveFocus();
  });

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
});
