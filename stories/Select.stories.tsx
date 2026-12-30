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
    const select = canvas.getByRole("combobox");
    await expect(select).toBeDisabled();
    await expect(select.nextElementSibling).toHaveStyle({ opacity: "0.5" });
  },
};

export const Chevron: Story = {
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox");
    const { parentElement: wrapper, nextElementSibling: chevron } = select;
    if (wrapper === null || chevron === null) throw new Error("no chevron");
    const field = select.getBoundingClientRect();
    const padding = () => parseFloat(getComputedStyle(select).paddingInlineEnd);

    await expect(select).toHaveStyle({ appearance: "none" });
    const box = chevron.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(field.right - padding());
    await expect(box.right).toBeLessThan(field.right);
    await expect(box.top + box.height / 2).toBeCloseTo(
      field.top + field.height / 2,
      0,
    );
    await expect(
      document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      ),
    ).toBe(select);

    wrapper.dir = "rtl";
    const mirrored = chevron.getBoundingClientRect();
    await expect(mirrored.right).toBeLessThanOrEqual(field.left + padding());
    await expect(mirrored.left).toBeGreaterThan(field.left);
    wrapper.removeAttribute("dir");

    // Forced colours replace an inherited colour, not one set on the `<svg>`.
    wrapper.style.color = "rgb(1, 2, 3)";
    await expect(chevron).toHaveStyle({ color: "rgb(1, 2, 3)" });
    wrapper.style.color = "";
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
