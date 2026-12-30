import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Disclosure, Section } from "../src";
import { withArgState } from "./arg-state";
import { DemoControls } from "./demo-controls";

const meta = {
  title: "Layout/Section",
  component: Section,
  args: {
    title: "Display",
    open: true,
    onToggle: fn(),
    action: <span className="text-xs text-neutral-400">action</span>,
    children: <DemoControls />,
  },
  argTypes: {
    action: { control: false },
    children: { control: false },
  },
  decorators: [withArgState("open", "onToggle", (open) => !open)],
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Closed: Story = {
  args: { open: false },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Display" }),
    ).toHaveAttribute("aria-expanded", "false");
    await expect(
      canvas.getByRole("checkbox", { hidden: true }),
    ).not.toBeVisible();
  },
};

const SECTION_PADDING_PX = 12;

export const Stacked: Story = {
  args: { open: false },
  render: (args) => (
    <div>
      <Section {...args} />
      <Section {...args} title="Output" />
      <Section {...args} title="Debug" />
    </div>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole("button", { name: "Display" });
    const next = canvas.getByRole("region", { name: "Output" });
    await expect(
      next.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
    ).toBe(SECTION_PADDING_PX);

    const section = next.getBoundingClientRect();
    const label = canvas
      .getByRole("button", { name: "Output" })
      .getBoundingClientRect();
    const center = label.top + label.height / 2;
    const below = canvas
      .getByRole("region", { name: "Debug" })
      .getBoundingClientRect().top;
    await expect(below - center).toBe(center - section.top - next.clientTop);

    const last = canvas.getByRole("region", { name: "Debug" });
    await expect(last.getBoundingClientRect().bottom).toBe(
      within(last)
        .getByRole("button", { name: "Debug" })
        .getBoundingClientRect().bottom,
    );
  },
};

export const NestedClosed: Story = {
  tags: ["!dev", "!autodocs"],
  render: (args) => (
    <div>
      <Section {...args}>
        <Disclosure title="Advanced" open={false} onToggle={args.onToggle}>
          <DemoControls />
        </Disclosure>
      </Section>
      <Section {...args} title="Output" />
    </div>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByRole("button", { name: "Advanced" });
    const next = canvas.getByRole("region", { name: "Output" });
    await expect(
      next.getBoundingClientRect().top - title.getBoundingClientRect().bottom,
    ).toBe(SECTION_PADDING_PX);
  },
};

export const ChildMargin: Story = {
  tags: ["!dev", "!autodocs"],
  args: { children: <div style={{ marginTop: 16 }}>Spaced</div> },
  play: async ({ canvas }) => {
    const title = canvas.getByRole("button", { name: "Display" });
    await expect(
      canvas.getByText("Spaced").getBoundingClientRect().top -
        title.getBoundingClientRect().bottom,
    ).toBe(16);
  },
};

export const Sticky: Story = {
  render: (args) => (
    <div data-testid="scroller" className="h-48 overflow-y-auto">
      <Section {...args} />
      <Section {...args} title="Output" />
    </div>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const title = canvas.getByRole("button", { name: "Display" });
    const top = () => scroller.getBoundingClientRect().top;

    scroller.scrollTop = 100;
    await expect(title.getBoundingClientRect().top).toBe(top());
    const box = title.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + 1, box.y + box.height / 2);
    await expect(title.contains(hit)).toBe(true);

    // Inside the button, or the scroller would clip its top edge.
    await userEvent.tab();
    await expect(title).toHaveFocus();
    await expect(getComputedStyle(title).outlineOffset).toBe("-2px");
    scroller.scrollTop = 100;

    const row = title.closest("h2")?.parentElement;
    await expect(row && getComputedStyle(row).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    );

    const slider = within(
      canvas.getByRole("region", { name: "Display" }),
    ).getByRole("slider");
    slider.focus();
    await expect(slider.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      title.getBoundingClientRect().bottom,
    );

    const next = canvas.getByRole("region", { name: "Output" });
    scroller.scrollTop += next.getBoundingClientRect().top - top() + 20;
    await expect(
      canvas.getByRole("button", { name: "Output" }).getBoundingClientRect()
        .top,
    ).toBe(top());
    await expect(title.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      top(),
    );
  },
};

export const StickyWrappedTitle: Story = {
  tags: ["!dev", "!autodocs"],
  args: {
    title: "Performance and quality settings",
    children: (
      <>
        <DemoControls />
        <a href="#notes">Notes</a>
        <DemoControls />
      </>
    ),
  },
  render: (args) => (
    <div data-testid="scroller" className="h-48 w-32 overflow-y-auto">
      <Section {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const title = canvas.getByRole("button", {
      name: "Performance and quality settings",
    });
    const notes = canvas.getByRole("link", { name: "Notes" });
    scroller.scrollTop +=
      notes.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top -
      10;
    // The title row's height is measured after the first layout.
    await waitFor(() =>
      expect(getComputedStyle(notes).scrollMarginTop).not.toBe("44px"),
    );
    notes.focus();
    await expect(notes.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      title.getBoundingClientRect().bottom,
    );
  },
};

export const CloseWhileStuck: Story = {
  tags: ["!dev", "!autodocs"],
  render: (args) => (
    <div data-testid="scroller" className="h-48 overflow-y-auto">
      <Section {...args} />
      <Section {...args} title="Output" open />
    </div>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller");
    const title = canvas.getByRole("button", { name: "Display" });
    scroller.scrollTop = 150;
    await userEvent.click(title);
    await expect(title).toHaveAttribute("aria-expanded", "false");
    await expect(title.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      scroller.getBoundingClientRect().top,
    );
  },
};

export const UnderAppOverlay: Story = {
  tags: ["!dev", "!autodocs"],
  render: (args) => (
    <div className="relative">
      <Section {...args} />
      <div data-testid="overlay" className="absolute inset-0 z-5" />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas
      .getByRole("button", { name: "Display" })
      .getBoundingClientRect();
    await expect(
      document.elementFromPoint(box.x + 1, box.y + box.height / 2),
    ).toBe(canvas.getByTestId("overlay"));
  },
};

export const AppPopup: Story = {
  tags: ["!dev", "!autodocs"],
  render: (args) => (
    <div>
      <Section {...args}>
        <div className="relative">
          <div data-testid="popup" className="absolute z-50 h-48 w-full" />
        </div>
      </Section>
      <Section {...args} title="Output" />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas
      .getByRole("button", { name: "Output" })
      .getBoundingClientRect();
    await expect(
      document.elementFromPoint(box.x + 1, box.y + box.height / 2),
    ).toBe(canvas.getByTestId("popup"));
  },
};

export const ActionFocus: Story = {
  tags: ["!dev", "!autodocs"],
  args: { action: <button type="button">menu</button>, children: null },
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.tab();
    const button = canvas.getByRole("button", { name: "menu" });
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineOffset).toBe("-2px");
  },
};

export const ActionPopup: Story = {
  tags: ["!dev", "!autodocs"],
  args: {
    action: (
      <span className="relative">
        <button type="button">menu</button>
        <span
          data-testid="popup"
          className="absolute top-full right-0 z-50 h-48 w-32"
        />
      </span>
    ),
    children: null,
  },
  render: (args) => (
    <div>
      <Section {...args} />
      <Section {...args} title="Output" action={null} />
    </div>
  ),
  play: async ({ canvas }) => {
    canvas.getByRole("button", { name: "menu" }).focus();
    const popup = canvas.getByTestId("popup");
    const box = popup.getBoundingClientRect();
    const next = canvas
      .getByRole("button", { name: "Output" })
      .getBoundingClientRect();
    const overNext = () =>
      document.elementFromPoint(box.x + 1, next.y + next.height / 2);
    await expect(overNext()).toBe(popup);

    // Safari does not focus a clicked button, so the pointer has to do.
    canvas.getByRole("button", { name: "menu" }).blur();
    if (!("__vitest_browser__" in window)) return;
    const { userEvent: pointer } = await import("vitest/browser");
    await pointer.hover(canvas.getByRole("button", { name: "menu" }));
    await expect(overNext()).toBe(popup);
  },
};

export const Interaction: Story = {
  play: async ({ args, canvas }) => {
    const header = canvas.getByRole("button", { name: "Display" });
    await userEvent.click(header);
    await expect(args.onToggle).toHaveBeenCalledOnce();
    await expect(header).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(header);
    await expect(args.onToggle).toHaveBeenCalledTimes(2);
    await expect(header).toHaveAttribute("aria-expanded", "true");
  },
};
