import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { controlStyles } from "../control-styles";
import {
  Disclosure,
  Hint,
  Section,
  Segmented,
  Select,
  Slider,
  Toggle,
} from "../index";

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

describe("hint", () => {
  const slider = (hint?: React.ReactNode) => (
    <Slider
      label="Exposure"
      hint={hint}
      value={1}
      min={0}
      max={2}
      step={1}
      format={(v) => `${v} EV`}
      onChange={() => {}}
    />
  );

  it("keeps the slider named by its label and value", () => {
    render(slider("Brightness."));
    expect(
      screen.getByRole("slider", { name: "Exposure 1 EV" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "About Exposure" }),
    ).toBeInTheDocument();
  });

  it.each([false, true, "", null])("adds no button for %j", (hint) => {
    render(slider(hint));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("takes the buttons' accessible names from the caller", () => {
    render(
      <Toggle
        label="Bloom"
        hint="Glow."
        hintLabels={{ open: "Bloom help", close: "Dismiss" }}
        checked={false}
        onChange={() => {}}
      />,
    );
    expect(
      screen.getByRole("button", { name: "Bloom help" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Dismiss", hidden: true }),
    ).toBeInTheDocument();
  });

  it("leaves the checkbox alone when the button is pressed", async () => {
    const onChange = vi.fn();
    render(
      <Toggle label="Bloom" hint="Glow." checked={false} onChange={onChange} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "About Bloom" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("checkbox", { name: "Bloom" })).toBeInTheDocument();
  });
});

describe("hint panel beside a side edge", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const open = (
    buttonLeft: number,
    left: number,
    { view = 360, anchored = true } = {},
  ) => {
    vi.stubGlobal("CSS", { supports: () => anchored });
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(
      view,
    );
    render(<Hint label="About">Glow.</Hint>);
    const button = screen.getByRole("button", { name: "About" });
    vi.spyOn(button, "getBoundingClientRect").mockReturnValue(
      new DOMRect(buttonLeft, 0, 16, 16),
    );
    const panel = screen.getByText("Glow.");
    vi.spyOn(panel, "getBoundingClientRect").mockReturnValue(
      new DOMRect(left, 0, 288, 40),
    );
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal("requestAnimationFrame", (frame: FrameRequestCallback) =>
      frames.push(frame),
    );
    fireEvent(panel, new Event("toggle"));
    // The rects are only settled a frame after `toggle`.
    expect(panel.style.translate).toBe("");
    for (const frame of frames) frame(0);
    return panel.style.translate;
  };

  it("is moved back on screen", () => {
    expect(open(180, -132)).toBe("176px");
  });

  it("is moved back to a button in the middle of a wide screen", () => {
    expect(open(600, 4, { view: 1280 })).toBe("460px");
  });

  it("stays where the stylesheet put it correctly", () => {
    expect(open(340, 68)).toBe("");
  });

  it("stays centred without anchor positioning", () => {
    expect(open(2, 36, { anchored: false })).toBe("");
  });
});

describe("disabled", () => {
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

describe("shared styles", () => {
  const slider = (disabled: boolean) => (
    <Slider
      label="Exposure"
      value={1}
      min={0}
      max={4}
      step={1}
      format={(v) => v.toFixed(2)}
      disabled={disabled}
      onChange={() => {}}
    />
  );

  it.each([
    [false, controlStyles.value],
    [true, controlStyles.valueDisabled],
  ])("colours a Slider's value when disabled is %s", (disabled, style) => {
    render(slider(disabled));
    expect(screen.getByText("1.00")).toHaveClass(style, { exact: false });
  });

  it("gives every focusable element the shared focus outline", () => {
    render(
      <>
        {slider(false)}
        <Toggle label="Bloom" checked onChange={() => {}} />
        <Select
          label="Scene"
          value="a"
          options={[{ value: "a", label: "Alpha" }]}
          onChange={() => {}}
        />
        <Segmented
          label="Mode"
          value="on"
          options={[
            { value: "on", label: "On" },
            { value: "off", label: "Off" },
          ]}
          onChange={() => {}}
        />
        <Disclosure title="Display" open onToggle={() => {}}>
          body
        </Disclosure>
        <Hint label="About">text</Hint>
      </>,
    );
    for (const element of [
      screen.getByRole("slider"),
      screen.getByRole("checkbox"),
      screen.getByRole("combobox"),
      screen.getByRole("radio", { name: "Off" }),
      screen.getByRole("button", { name: "Display" }),
      screen.getByRole("button", { name: "About" }),
      screen.getByRole("button", { name: "Close", hidden: true }),
    ]) {
      expect(element).toHaveClass(controlStyles.focus);
    }
    expect(screen.getByRole("radio", { name: "On" })).toHaveClass(
      controlStyles.focusSelected,
    );
    expect(screen.getByRole("checkbox").className).not.toContain(
      "outline-offset",
    );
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
    await waitFor(() => {
      expect(inner).not.toBeVisible();
    });
  });

  it("keeps the action outside the toggle button", () => {
    render(<Harness />);
    expect(screen.getByRole("button", { name: "Pin" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Fog" })).toBeInTheDocument();
  });
});

describe("Section", () => {
  it("does not scroll on a close that a refused click did not cause", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    const view = (open: boolean) => (
      <Section title="Display" open={open} onToggle={() => {}}>
        body
      </Section>
    );
    const { rerender } = render(view(true));
    await userEvent.click(screen.getByRole("button", { name: "Display" }));
    await new Promise(requestAnimationFrame);
    rerender(view(false));
    expect(scroll).not.toHaveBeenCalled();
    scroll.mockRestore();
  });

  it("folds where `scrollIntoView` is missing", async () => {
    const original = Element.prototype.scrollIntoView;
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    const Folding = () => {
      const [open, setOpen] = useState(true);
      return (
        <Section
          title="Display"
          open={open}
          onToggle={() => {
            setOpen(!open);
          }}
        >
          body
        </Section>
      );
    };
    try {
      render(<Folding />);
      const title = screen.getByRole("button", { name: "Display" });
      await userEvent.click(title);
      expect(title).toHaveAttribute("aria-expanded", "false");
    } finally {
      Element.prototype.scrollIntoView = original;
    }
  });
});
