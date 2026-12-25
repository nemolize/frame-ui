import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Segmented } from "../src";
import { withArgState } from "./arg-state";

const meta = {
  title: "Forms/Segmented",
  component: Segmented,
  args: {
    label: "Anti-aliasing",
    value: "fxaa",
    options: [
      { value: "off", label: "Off" },
      { value: "fxaa", label: "FXAA" },
      { value: "smaa", label: "SMAA" },
    ],
    disabled: false,
    onChange: fn(),
  },
  decorators: [withArgState("value", "onChange")],
} satisfies Meta<typeof Segmented>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).toBeDisabled();
    }
  },
};

export const Interaction: Story = {
  play: async ({ args, canvas }) => {
    const smaa = canvas.getByRole("radio", { name: "SMAA" });
    await userEvent.click(smaa);
    await expect(args.onChange).toHaveBeenLastCalledWith("smaa");
    await expect(smaa).toBeChecked();
    const off = canvas.getByRole("radio", { name: "Off" });
    await userEvent.click(off);
    await expect(args.onChange).toHaveBeenLastCalledWith("off");
    await expect(off).toBeChecked();
  },
};

export const Resettable: Story = {
  args: { defaultValue: "fxaa" },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "SMAA" }));
    const control = canvas.getByRole("radio", { name: "FXAA" });
    await userEvent.click(
      canvas.getByRole("button", { name: "Reset Anti-aliasing" }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith("fxaa");
    await expect(control).toBeChecked();
    await expect(control).toHaveFocus();
    await expect(
      canvas.queryByRole("button", { name: "Reset Anti-aliasing" }),
    ).not.toBeInTheDocument();
  },
};
