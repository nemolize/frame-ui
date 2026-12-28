import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";

import {
  controlStyles,
  Hint,
  Section,
  Segmented,
  Select,
  Slider,
  Toggle,
} from "../src";

const meta = {
  title: "Layout/Targets",
  tags: ["!dev", "!autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const MIN_TARGET_PX = 44;

const noop = () => {};

const overlaps = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const expectTargets = async (root: HTMLElement) => {
  // A checkbox is reached through its whole label, so that is its target.
  const targets = [
    ...root.querySelectorAll<HTMLElement>(
      'button, select, input:not([type="checkbox"]), label:has(input)',
    ),
  ]
    .map((element) => ({
      name:
        element.getAttribute("aria-label") ??
        (element.textContent || element.tagName),
      box: element.getBoundingClientRect(),
    }))
    .filter(({ box }) => box.width > 0);
  await expect(
    targets
      .filter(
        ({ box }) => box.width < MIN_TARGET_PX || box.height < MIN_TARGET_PX,
      )
      .map(({ name, box }) => `${name}: ${box.width}x${box.height}`),
  ).toEqual([]);
  await expect(
    targets.flatMap((a, index) =>
      targets
        .slice(index + 1)
        .filter((b) => overlaps(a.box, b.box))
        .map((b) => `${a.name} / ${b.name}`),
    ),
  ).toEqual([]);
};

const EveryPart = () => (
  <div data-testid="panel" className="w-32 overflow-y-auto">
    <Section title="Display" open onToggle={noop}>
      <Slider
        label="Exposure"
        hint="Each step doubles the brightness."
        value={2}
        defaultValue={1}
        min={0}
        max={4}
        step={1}
        format={String}
        onChange={noop}
      />
      <Toggle
        label="FX"
        hint="Effects after the scene."
        checked={false}
        defaultValue
        onChange={noop}
      />
      <Segmented
        label="Scale"
        hint="Render resolution."
        value="1"
        defaultValue="2"
        options={[
          { value: "1", label: "1" },
          { value: "2", label: "2" },
          { value: "3", label: "Native" },
        ]}
        onChange={noop}
      />
      <Select
        label="Scene"
        hint="What the renderer draws."
        value="b"
        defaultValue="a"
        options={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        onChange={noop}
      />
    </Section>
  </div>
);

export const NarrowContainer: Story = {
  render: () => <EveryPart />,
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel");
    await expectTargets(panel);
    await expect(panel.scrollWidth).toBe(panel.clientWidth);
    await userEvent.click(
      canvas.getByRole("button", { name: "About Exposure" }),
    );
    const close = canvas
      .getAllByRole("button", { name: "Close" })[0]
      ?.getBoundingClientRect();
    await expect(close?.width).toBeGreaterThanOrEqual(MIN_TARGET_PX);
    await expect(close?.height).toBeGreaterThanOrEqual(MIN_TARGET_PX);
  },
};

/** The buttons of a disabled part still work, so nothing may mark them disabled. */
export const DisabledWithHint: Story = {
  render: () => (
    <Segmented
      label="Scale"
      hint="Render resolution."
      disabled
      value="1"
      options={[{ value: "1", label: "1" }]}
      onChange={noop}
    />
  ),
  play: async ({ canvas }) => {
    const hint = canvas.getByRole("button", { name: "About Scale" });
    await expect(hint.closest('[aria-disabled="true"]')).toBeNull();
    await expect(
      canvas.getByRole("radiogroup", { name: "Scale" }),
    ).toHaveAttribute("aria-disabled", "true");
  },
};

export const TitleBesideAction: Story = {
  render: () => (
    <div className="w-32">
      <Section
        title="Lighting"
        open
        onToggle={noop}
        action={<Hint label="About lighting">Sun and sky.</Hint>}
      >
        {null}
      </Section>
    </div>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole("button", { name: "Lighting" });
    const range = document.createRange();
    range.selectNodeContents(title);
    const text = range.getBoundingClientRect();
    const action = canvas
      .getByRole("button", { name: "About lighting" })
      .getBoundingClientRect();
    await expect(overlaps(text, action)).toBe(false);
    const ring = canvas.getByText("?");
    range.selectNodeContents(ring);
    const glyph = range.getBoundingClientRect();
    const circle = ring.getBoundingClientRect();
    await expect(
      Math.abs(glyph.y + glyph.height / 2 - circle.y - circle.height / 2),
    ).toBeLessThan(0.75);
  },
};

/** A wrapped `Toggle` still toggles from anywhere on its label's line. */
export const WrappedToggle: Story = {
  render: () => (
    <div data-testid="panel" className="w-36">
      <Toggle
        label="Depth of field"
        hint="Blurs what is out of focus."
        checked
        onChange={noop}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel").getBoundingClientRect();
    const label = canvas.getByText("Depth of field").getBoundingClientRect();
    const hit = document.elementFromPoint(
      panel.right - 2,
      label.y + label.height / 2,
    );
    await expect(hit?.closest("label")?.control).toBe(
      canvas.getByRole("checkbox"),
    );
  },
};

/** The floor holds under the common `62.5%` root reset. */
export const SmallRootFontSize: Story = {
  render: () => <EveryPart />,
  play: async ({ canvas }) => {
    document.documentElement.style.fontSize = "10px";
    try {
      await expectTargets(canvas.getByTestId("panel"));
    } finally {
      document.documentElement.style.fontSize = "";
    }
  },
};

export const HintBesideLabel: Story = {
  render: () => (
    <div data-testid="panel">
      <Toggle
        label="Bloom"
        hint="Glow around bright areas."
        checked
        defaultValue
        onChange={noop}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel");
    const hint = canvas.getByRole("button", { name: "About Bloom" });
    const label = canvas.getByText("Bloom");
    const gaps = new Set<number>();
    for (let width = 128; width <= 220; width += 1) {
      panel.style.width = `${width}px`;
      // The text, since the label box itself may stretch.
      const text = document.createRange();
      text.selectNodeContents(label);
      const from = text.getBoundingClientRect();
      const to = hint.getBoundingClientRect();
      // On a line of its own it starts at the left edge instead.
      if (to.top < from.bottom) gaps.add(Math.round(to.left - from.right));
    }
    await expect([...gaps].filter((gap) => gap > 10)).toEqual([]);
  },
};

/** An app's own selected control keeps its focus outline on the fill. */
export const SelectedFocus: Story = {
  render: () => (
    <button
      type="button"
      className={`${controlStyles.target} ${controlStyles.selected} ${controlStyles.focusSelected}`}
    >
      On
    </button>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    const button = canvas.getByRole("button", { name: "On" });
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineOffset).toBe("-2px");
  },
};

export const LongTitle: Story = {
  render: () => (
    <div data-testid="panel" className="w-32 overflow-y-auto">
      <Section
        title="Performance"
        open
        onToggle={noop}
        action={<Hint label="About performance">Frame time.</Hint>}
      >
        {null}
      </Section>
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel");
    await expect(panel.scrollWidth).toBe(panel.clientWidth);
  },
};

/** A value stays on one line, and a long one-word label does not push it out. */
export const SliderValue: Story = {
  render: () => (
    <div data-testid="panel">
      <Slider
        label="Depth of field"
        hint="Blurs what is out of focus."
        value={1.25}
        defaultValue={1}
        min={0}
        max={4}
        step="any"
        format={(v) => `${v.toFixed(2)} EV`}
        onChange={noop}
      />
      <Slider
        label="Supersampling"
        hint="Samples per pixel."
        value={1}
        min={0}
        max={4}
        step={1}
        format={() => "100%"}
        onChange={noop}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel");
    for (const width of [128, 192, 256]) {
      panel.style.width = `${width}px`;
      await expect(panel.scrollWidth).toBe(panel.clientWidth);
      for (const text of ["1.25 EV", "100%"]) {
        await expect(canvas.getByText(text).getClientRects()).toHaveLength(1);
        await expect(
          canvas.getByText(text).getBoundingClientRect().height,
        ).toBeLessThan(30);
      }
    }
  },
};

/** A wrapping label does not squeeze its checkbox. */
export const CheckboxSize: Story = {
  render: () => (
    <div className="w-32">
      <Toggle label="Ambient occlusion" checked onChange={noop} />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox").getBoundingClientRect().width,
    ).toBe(16);
  },
};
