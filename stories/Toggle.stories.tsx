import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Toggle } from "../src";
import { withArgState } from "./arg-state";

const meta = {
  title: "Forms/Toggle",
  component: Toggle,
  args: {
    label: "Joysticks",
    checked: true,
    disabled: false,
    onChange: fn(),
  },
  decorators: [withArgState("checked", "onChange")],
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
    await userEvent.click(checkbox);
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await expect(checkbox).toBeChecked();
  },
};

export const Resettable: Story = {
  args: { defaultValue: true },
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole("checkbox");
    await userEvent.click(control);
    await userEvent.click(
      canvas.getByRole("button", { name: "Reset Joysticks" }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith(true);
    await expect(control).toBeChecked();
    await expect(control).toHaveFocus();
    await expect(
      canvas.queryByRole("button", { name: "Reset Joysticks" }),
    ).not.toBeInTheDocument();
  },
};
