import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";

import { Hint, Segmented, Select, Slider, Toggle } from "../src";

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
    <div className="ml-40 space-y-2">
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
