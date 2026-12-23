import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent } from "storybook/test";

import { Segmented, type SegmentedProps } from "../src";
import { ArgState } from "./arg-state";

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
  render: function Render(args) {
    const [, updateArgs] = useArgs<SegmentedProps<string>>();
    return (
      <ArgState arg={args.value}>
        {(value, set) => (
          <Segmented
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
  },
};
