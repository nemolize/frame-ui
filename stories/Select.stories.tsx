import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent } from "storybook/test";

import { Select, type SelectProps } from "../src";
import { ArgState } from "./arg-state";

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
  render: function Render(args) {
    const [, updateArgs] = useArgs<SelectProps<string>>();
    return (
      <ArgState arg={args.value}>
        {(value, set) => (
          <Select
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
  },
};
