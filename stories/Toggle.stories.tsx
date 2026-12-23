import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent } from "storybook/test";

import { Toggle, type ToggleProps } from "../src";
import { ArgState } from "./arg-state";

const meta = {
  title: "Forms/Toggle",
  component: Toggle,
  args: {
    label: "Joysticks",
    checked: true,
    disabled: false,
    onChange: fn(),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<ToggleProps>();
    return (
      <ArgState arg={args.checked}>
        {(checked, set) => (
          <Toggle
            {...args}
            checked={checked}
            onChange={(checked) => {
              args.onChange(checked);
              set(checked);
              updateArgs({ checked });
            }}
          />
        )}
      </ArgState>
    );
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("checkbox")).toBeDisabled();
  },
};

export const Interaction: Story = {
  play: async ({ args, canvas }) => {
    const checkbox = canvas.getByRole("checkbox", { name: "Joysticks" });
    await userEvent.click(checkbox);
    await expect(args.onChange).toHaveBeenLastCalledWith(false);
    await expect(checkbox).not.toBeChecked();
  },
};
