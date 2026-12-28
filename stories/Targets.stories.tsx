import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";

import { Section, Segmented, Select, Slider, Toggle } from "../src";

const meta = {
  title: "Layout/Targets",
  tags: ["!autodocs"],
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

export const NarrowContainer: Story = {
  render: () => (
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
  ),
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
