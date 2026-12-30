import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

import { Section, Toggle } from "../src";
import { DemoControls } from "./demo-controls";

const meta = {
  title: "Layout/Hover",
  tags: ["!dev", "!autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Only a real pointer sets `:hover`, so this runs under Vitest's browser. */
export const EveryControlChangesColour: Story = {
  render: () => (
    <Section title="Display" open onToggle={() => {}}>
      <DemoControls />
      <Toggle label="Bloom" hint="Glow." checked onChange={() => {}} />
    </Section>
  ),
  play: async ({ canvas }) => {
    if (!("__vitest_browser__" in window)) return;
    const { userEvent } = await import("vitest/browser");
    const colours = (element: Element) => {
      const style = getComputedStyle(element);
      return [style.color, style.backgroundColor, style.accentColor].join();
    };
    const checkbox = canvas.getByRole("checkbox", { name: "Joysticks" });
    const row = checkbox.closest("label")?.parentElement;
    const cases: readonly (readonly [Element, Element])[] = [
      ...[
        canvas.getByRole("button", { name: "Display" }),
        canvas.getByRole("slider"),
        canvas.getByRole("radio", { name: "Off" }),
        canvas.getByRole("radio", { name: "FXAA" }),
        canvas.getByRole("combobox"),
      ].map((element) => [element, element] as const),
      [canvas.getByText("Joysticks"), row ?? checkbox],
      // The blank rest of a `Toggle`'s row, which toggles it too.
      [row?.querySelector(":scope > div > label") ?? checkbox, row ?? checkbox],
    ];
    for (const [pointed, painted] of cases) {
      await userEvent.unhover(pointed);
      const rest = colours(painted);
      await userEvent.hover(pointed);
      await expect(colours(painted), pointed.outerHTML).not.toBe(rest);
    }
    // The row's symbols lighten with the fill, or they would be too faint on it.
    const symbol = canvas.getByRole("button", { name: "About Bloom" });
    await userEvent.unhover(canvas.getByText("Bloom"));
    const faint = getComputedStyle(symbol).color;
    await userEvent.hover(canvas.getByText("Bloom"));
    await expect(getComputedStyle(symbol).color).not.toBe(faint);
  },
};
