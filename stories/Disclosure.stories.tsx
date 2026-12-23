import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Disclosure } from "../src";
import { withArgState } from "./arg-state";
import { DemoToggle } from "./demo-controls";

const meta = {
  title: "Layout/Disclosure",
  component: Disclosure,
  args: {
    title: "Display",
    open: true,
    onToggle: fn(),
    action: <span className="text-xs text-neutral-500">action</span>,
    children: <DemoToggle />,
  },
  argTypes: {
    action: { control: false },
    children: { control: false },
  },
  decorators: [withArgState("open", "onToggle", (open) => !open)],
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Closed: Story = {
  args: { open: false },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Display" }),
    ).toHaveAttribute("aria-expanded", "false");
    await expect(
      canvas.getByRole("checkbox", { hidden: true }),
    ).not.toBeVisible();
  },
};

export const Interaction: Story = {
  play: async ({ args, canvas }) => {
    const header = canvas.getByRole("button", { name: "Display" });
    await userEvent.click(header);
    await expect(args.onToggle).toHaveBeenCalledOnce();
    await expect(header).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(header);
    await expect(args.onToggle).toHaveBeenCalledTimes(2);
    await expect(header).toHaveAttribute("aria-expanded", "true");
  },
};
