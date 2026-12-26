import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Select } from "../src";
import { withArgState } from "./arg-state";

const meta = {
  title: "Forms/Select",
  component: Select,
  args: {
    label: "Scene",
    value: "a",
    options: [
      { value: "a", label: "Alpha" },
      { value: "b", label: "Beta" },
    ],
    disabled: false,
    onChange: fn(),
  },
  decorators: [withArgState("value", "onChange")],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox")).toBeDisabled();
  },
};

export const Interaction: Story = {
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole("combobox", { name: "Scene" });
    await userEvent.selectOptions(select, "b");
    await expect(args.onChange).toHaveBeenLastCalledWith("b");
    await expect(select).toHaveValue("b");
    await userEvent.selectOptions(select, "a");
    await expect(args.onChange).toHaveBeenLastCalledWith("a");
    await expect(select).toHaveValue("a");
  },
};

export const Resettable: Story = {
  args: { defaultValue: "a" },
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole("combobox");
    await userEvent.selectOptions(control, "b");
    await userEvent.click(canvas.getByRole("button", { name: "Reset Scene" }));
    await expect(args.onChange).toHaveBeenLastCalledWith("a");
    await expect(control).toHaveValue("a");
    await expect(control).toHaveFocus();
    await expect(
      canvas.queryByRole("button", { name: "Reset Scene" }),
    ).not.toBeInTheDocument();
  },
};
