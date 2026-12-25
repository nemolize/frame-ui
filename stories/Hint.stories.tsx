import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";

import { Hint, Section, Segmented, Select, Slider, Toggle } from "../src";

const meta = {
  title: "Forms/Hint",
  component: Hint,
  args: {
    label: "About exposure",
    children: "Each step doubles the brightness.",
  },
} satisfies Meta<typeof Hint>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const edgesOf = (element: Element) => {
  const rect = element.getBoundingClientRect();
  return {
    centreX: rect.x + rect.width / 2,
    top: rect.top,
    bottom: rect.bottom,
  };
};

/** `hint` on a control puts the button after its label. */
export const OnControls: Story = {
  render: () => (
    // Room on both sides, so the panel can centre on its button.
    <div className="mt-2 ml-40 space-y-2">
      <Slider
        label="Exposure"
        hint="Each step doubles the brightness."
        value={1}
        min={0}
        max={4}
        step={1}
        format={String}
        onChange={() => {}}
      />
      <Toggle
        label="Bloom"
        hint="Glow around bright areas."
        checked
        onChange={() => {}}
      />
      <Segmented
        label="Anti-aliasing"
        hint="Smooths jagged edges."
        value="off"
        options={[{ value: "off", label: "Off" }]}
        onChange={() => {}}
      />
      <Select
        label="Scene"
        hint="What the renderer draws."
        value="a"
        options={[{ value: "a", label: "Alpha" }]}
        onChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    // The rest of each label row still reaches its control.
    for (const [name, control] of [
      ["About Exposure", canvas.getByRole("slider")],
      ["About Bloom", canvas.getByRole("checkbox")],
      ["About Scene", canvas.getByRole("combobox")],
    ] as const) {
      const fill = canvas.getByRole("button", { name }).parentElement
        ?.nextElementSibling;
      if (!(fill instanceof HTMLLabelElement))
        throw new Error(`no fill: ${name}`);
      await expect(fill.control).toBe(control);
      await expect(fill.getBoundingClientRect().width).toBeGreaterThan(0);
    }
    for (const [name, text] of [
      ["About Exposure", "Each step doubles the brightness."],
      ["About Bloom", "Glow around bright areas."],
      ["About Anti-aliasing", "Smooths jagged edges."],
      ["About Scene", "What the renderer draws."],
    ] as const) {
      const button = canvas.getByRole("button", { name });
      const panel = canvas.getByText(text);
      await expect(panel).not.toBeVisible();
      // `auto` is what closes it on Esc or an outside tap, which synthetic events cannot drive.
      await expect(panel.closest("[popover]")).toHaveAttribute(
        "popover",
        "auto",
      );
      // The tap target reaches 24px, past the 16px circle.
      const circle = edgesOf(button);
      for (const y of [circle.top - 3, circle.bottom + 3]) {
        await expect(document.elementFromPoint(circle.centreX, y)).toBe(button);
      }
      await userEvent.click(button);
      await expect(panel).toBeVisible();
      const from = edgesOf(button);
      const to = edgesOf(panel);
      await expect(Math.abs(to.top - from.bottom - 4)).toBeLessThan(2);
      await expect(Math.abs(to.centreX - from.centreX)).toBeLessThan(2);
      await userEvent.click(button);
      await waitFor(() => expect(panel).not.toBeVisible());
    }
  },
};

/** Opens upwards when there is no room below. */
export const NearBottomEdge: Story = {
  render: (args) => (
    <div className="fixed right-1 bottom-1">
      <Hint {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: args.label });
    await userEvent.click(button);
    const panel = canvas.getByText("Each step doubles the brightness.");
    const box = panel.getBoundingClientRect();
    await expect(box.bottom).toBeLessThanOrEqual(edgesOf(button).top);
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    await userEvent.click(canvas.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(panel).not.toBeVisible());
  },
};

/** Stays on screen beside either side edge. */
export const NearSideEdges: Story = {
  render: () => (
    <>
      <div className="fixed top-1 left-1">
        <Hint label="Left hint">Left explanation.</Hint>
      </div>
      <div className="fixed top-1 right-1">
        <Hint label="Right hint">Right explanation.</Hint>
      </div>
    </>
  ),
  play: async ({ canvas }) => {
    for (const side of ["Left", "Right"]) {
      const button = canvas.getByRole("button", { name: `${side} hint` });
      await userEvent.click(button);
      const panel = canvas.getByText(`${side} explanation.`);
      await expect(panel).toBeVisible();
      const box = panel.getBoundingClientRect();
      await expect(box.left).toBeGreaterThanOrEqual(0);
      await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
      await userEvent.click(button);
      await waitFor(() => expect(panel).not.toBeVisible());
    }
  },
};

/** The whole label row reaches its control when there is no hint, hidden reset button included. */
export const RowsWithoutHint: Story = {
  render: () => (
    <div className="mt-2 space-y-2">
      <Slider
        label="Exposure"
        value={1}
        defaultValue={1}
        min={0}
        max={4}
        step={1}
        format={String}
        onChange={() => {}}
      />
      <Toggle label="Bloom" checked defaultValue onChange={() => {}} />
      <Select
        label="Scene"
        value="a"
        defaultValue="a"
        options={[{ value: "a", label: "Alpha" }]}
        onChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const text of ["Exposure", "Bloom", "Scene"]) {
      const label = canvas.getByText(text, { selector: "label" });
      const rect = label.getBoundingClientRect();
      const row = label.closest(".space-y-2 > *")?.getBoundingClientRect();
      if (!row) throw new Error(`no row: ${text}`);
      const y = rect.top + Math.min(rect.height, 20) / 2;
      const dead: number[] = [];
      for (let x = rect.left + 1; x < row.right; x += 1) {
        const hit = document.elementFromPoint(x, y)?.closest("label, input");
        if (!hit) dead.push(Math.round(x));
      }
      await expect(dead).toEqual([]);
    }
  },
};

/** A wrapping label leaves room for the button's tap target. */
export const NarrowPanel: Story = {
  render: () => (
    <div className="w-36 overflow-y-auto">
      <Slider
        label="Temporal anti-aliasing sharpness"
        hint="Edge contrast."
        value={1}
        defaultValue={1}
        min={0}
        max={4}
        step={1}
        format={String}
        onChange={() => {}}
      />
      <Toggle
        label="Temporal anti-aliasing strength"
        hint="Blends frames."
        checked
        defaultValue
        onChange={() => {}}
      />
      <Segmented
        label="Temporal anti-aliasing filter"
        hint="How samples are weighted."
        value="off"
        defaultValue="off"
        options={[{ value: "off", label: "Off" }]}
        onChange={() => {}}
      />
      <Select
        label="Temporal anti-aliasing quality"
        hint="Samples per pixel."
        value="a"
        defaultValue="a"
        options={[{ value: "a", label: "Alpha" }]}
        onChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = canvas
      .getByRole("checkbox")
      .closest<HTMLElement>(".overflow-y-auto");
    if (!panel) throw new Error("no panel");
    await expect(panel.scrollWidth).toBe(panel.clientWidth);
  },
};

/** A value with a space wraps before the label breaks inside a word. */
export const WholeWordLabel: Story = {
  render: () => (
    <div className="w-32">
      <Slider
        label="Exposure"
        value={1}
        defaultValue={1}
        min={0}
        max={4}
        step={1}
        format={(v) => `${v.toFixed(2)} EV`}
        onChange={() => {}}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText("Exposure", { selector: "label" });
    await expect(label.getClientRects()[0]?.height).toBeLessThan(30);
  },
};

/** At every width a row is 20px label lines, plus 16px when the button drops below them. */
export const WrappedRowHeight: Story = {
  render: () => (
    <div data-testid="panel">
      <Toggle label="Depth of field" checked defaultValue onChange={() => {}} />
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel");
    const heights = new Set<number | undefined>();
    for (let width = 100; width <= 200; width += 1) {
      panel.style.width = `${width}px`;
      heights.add(panel.firstElementChild?.getBoundingClientRect().height);
    }
    await expect(
      [...heights].filter((h) => ![0, 16].includes((h ?? 0) % 20)),
    ).toEqual([]);
  },
};

/** As a `Section` action, at the panel's right edge. */
export const SectionAction: Story = {
  render: (args) => (
    <div className="w-36 overflow-y-auto">
      <Section
        title="Lighting"
        open
        onToggle={() => {}}
        action={<Hint {...args} />}
      >
        {null}
      </Section>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const panel = canvas
      .getByRole("button", { name: args.label })
      .closest<HTMLElement>(".overflow-y-auto");
    if (!panel) throw new Error("no panel");
    await expect(panel.scrollWidth).toBe(panel.clientWidth);
  },
};
