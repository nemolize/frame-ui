import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, fn, userEvent } from "storybook/test";

import { Slider } from "../src";
import { withArgState } from "./arg-state";

const meta = {
  title: "Forms/Slider",
  component: Slider,
  args: {
    label: "Exposure",
    value: 1,
    min: 0,
    max: 4,
    step: "any",
    format: (v) => v.toFixed(2),
    disabled: false,
    onChange: fn(),
  },
  decorators: [withArgState("value", "onChange")],
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** `shown` displays a value other than the one the track holds. */
export const ShownValue: Story = {
  render: (args) => <Slider {...args} shown={args.value / 4} />,
  args: {
    label: "Exposure (auto)",
    value: 2,
    step: 0.1,
    format: (v) => `${v.toFixed(2)} EV`,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("slider")).toHaveValue("2");
    await expect(canvas.getByText("0.50 EV")).toBeVisible();
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("slider")).toBeDisabled();
  },
};

export const Interaction: Story = {
  play: async ({ args, canvas }) => {
    const slider = canvas.getByRole("slider");
    await fireEvent.change(slider, { target: { value: "2.5" } });
    await expect(args.onChange).toHaveBeenLastCalledWith(2.5);
    await expect(await canvas.findByText("2.50")).toBeVisible();
    await fireEvent.change(slider, { target: { value: "2" } });
    await expect(args.onChange).toHaveBeenLastCalledWith(2);
    await expect(slider).toHaveValue("2");
  },
};

export const Resettable: Story = {
  args: { defaultValue: 1 },
  play: async ({ args, canvas }) => {
    const control = canvas.getByRole("slider");
    await fireEvent.change(control, { target: { value: "2.5" } });
    await userEvent.click(
      canvas.getByRole("button", { name: "Reset Exposure" }),
    );
    await expect(args.onChange).toHaveBeenLastCalledWith(1);
    await expect(control).toHaveValue("1");
    await expect(control).toHaveFocus();
    await expect(
      canvas.queryByRole("button", { name: "Reset Exposure" }),
    ).not.toBeInTheDocument();
  },
};
