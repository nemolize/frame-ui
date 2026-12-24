import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Disclosure, Section } from "../src";
import { withArgState } from "./arg-state";
import { DemoControls } from "./demo-controls";

const meta = {
  title: "Layout/Section",
  component: Section,
  args: {
    title: "Display",
    open: true,
    onToggle: fn(),
    action: <span className="text-xs text-neutral-500">action</span>,
    children: <DemoControls />,
  },
  argTypes: {
    action: { control: false },
    children: { control: false },
  },
  decorators: [withArgState("open", "onToggle", (open) => !open)],
} satisfies Meta<typeof Section>;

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

const PARENT_GAP_PX = 12;

export const Stacked: Story = {
  args: { open: false },
  render: (args) => (
    <div className="flex flex-col" style={{ gap: PARENT_GAP_PX }}>
      <Section {...args} />
      <Section {...args} title="Output" />
    </div>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole("button", { name: "Display" });
    const next = canvas.getByRole("region", { name: "Output" });
    await expect(
      next.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
    ).toBe(PARENT_GAP_PX);
  },
};

export const NestedClosed: Story = {
  tags: ["!dev", "!autodocs"],
  render: (args) => (
    <div className="flex flex-col" style={{ gap: PARENT_GAP_PX }}>
      <Section {...args}>
        <Disclosure title="Advanced" open={false} onToggle={args.onToggle}>
          <DemoControls />
        </Disclosure>
      </Section>
      <Section {...args} title="Output" />
    </div>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole("button", { name: "Advanced" });
    const next = canvas.getByRole("region", { name: "Output" });
    await expect(
      next.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
    ).toBe(PARENT_GAP_PX);
  },
};

export const ChildMargin: Story = {
  tags: ["!dev", "!autodocs"],
  args: { children: <div style={{ marginTop: 16 }}>Spaced</div> },
  play: async ({ canvas }) => {
    const title = canvas.getByRole("button", { name: "Display" });
    await expect(
      canvas.getByText("Spaced").getBoundingClientRect().top -
        title.getBoundingClientRect().bottom,
    ).toBe(16);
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
