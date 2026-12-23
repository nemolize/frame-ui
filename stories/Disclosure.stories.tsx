import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent } from "storybook/test";

import { Disclosure, type DisclosureProps, Toggle } from "../src";
import { ArgState } from "./arg-state";

const meta = {
  title: "Layout/Disclosure",
  component: Disclosure,
  args: {
    title: "Display",
    open: true,
    onToggle: fn(),
    action: <span className="text-xs text-neutral-500">action</span>,
    children: <Toggle label="Joysticks" checked onChange={fn()} />,
  },
  argTypes: {
    action: { control: false },
    children: { control: false },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<DisclosureProps>();
    return (
      <ArgState arg={args.open}>
        {(open, set) => (
          <Disclosure
            {...args}
            open={open}
            onToggle={() => {
              args.onToggle();
              set(!open);
              updateArgs({ open: !open });
            }}
          />
        )}
      </ArgState>
    );
  },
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
    await expect(canvas.queryByRole("checkbox")).not.toBeInTheDocument();
  },
};

export const Interaction: Story = {
  play: async ({ args, canvas }) => {
    const header = canvas.getByRole("button", { name: "Display" });
    await userEvent.click(header);
    await expect(args.onToggle).toHaveBeenCalledOnce();
    await expect(header).toHaveAttribute("aria-expanded", "false");
  },
};
