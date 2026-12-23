import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fireEvent, fn } from "storybook/test";

import { Slider, type SliderProps } from "../src";
import { ArgState } from "./arg-state";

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
  render: function Render(args) {
    const [, updateArgs] = useArgs<SliderProps>();
    return (
      <ArgState arg={args.value}>
        {(value, set) => (
          <Slider
            {...args}
            value={value}
            onChange={(value) => {
              args.onChange(value);
              set(value);
              updateArgs({ value });
            }}
          />
        )}
      </ArgState>
    );
  },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** `shown` displays a value other than the one the track holds. */
export const ShownValue: Story = {
  args: {
    label: "Exposure (auto)",
    value: 2,
    shown: 0.5,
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
  },
};
