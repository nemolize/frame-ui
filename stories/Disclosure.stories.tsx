import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import { Disclosure } from "../src";
import { withArgState } from "./arg-state";
import { DemoToggle } from "./demo-controls";

const meta = {
  title: "Layout/Disclosure",
  component: Disclosure,
  args: {
    title: "Display",
    open: true,
    onToggle: fn(),
    action: <span className="text-xs text-neutral-400">action</span>,
    children: <DemoToggle />,
  },
  argTypes: {
    action: { control: false },
    children: { control: false },
  },
  decorators: [withArgState("open", "onToggle", (open) => !open)],
} satisfies Meta<typeof Disclosure>;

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

const bodyOf = (header: HTMLElement) => {
  const body = document.getElementById(
    header.getAttribute("aria-controls") ?? "",
  );
  if (!body) throw new Error("no fold body");
  return body;
};

const expectNoJump = async (
  header: HTMLElement,
  follower: HTMLElement,
  slack = 1,
) => {
  const body = bodyOf(header);
  const top = () => follower.getBoundingClientRect().top;
  const hold = (time: number) => {
    const animation = body.getAnimations()[0];
    if (!animation) throw new Error("no fold animation");
    animation.pause();
    animation.currentTime = time;
    return animation;
  };
  // Just short of 150ms, where an opening animation would be over.
  const end = 149.9;

  let rest = top();
  await userEvent.click(header);
  let animation = hold(0);
  await expect(Math.abs(top() - rest)).toBeLessThan(slack);
  await expect(getComputedStyle(body).overflow).toBe("clip");
  hold(end);
  const shut = top();
  animation.finish();
  await waitFor(() => expect(body).not.toBeVisible());
  await expect(Math.abs(top() - shut)).toBeLessThan(slack);

  rest = top();
  await userEvent.click(header);
  animation = hold(0);
  await expect(Math.abs(top() - rest)).toBeLessThan(slack);
  hold(end);
  const full = top();
  animation.finish();
  await waitFor(() => expect(body.style.overflow).toBe(""));
  await expect(Math.abs(top() - full)).toBeLessThan(slack);
};

// Its own state, so no other fold moves while this one is measured.
const Own = ({
  title,
  bodyClassName,
  children,
}: {
  readonly title: string;
  readonly bodyClassName?: string;
  readonly children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(true);
  return (
    <Disclosure
      title={title}
      {...(bodyClassName === undefined ? {} : { bodyClassName })}
      open={open}
      onToggle={() => {
        setOpen(!open);
      }}
    >
      {children}
    </Disclosure>
  );
};

const margins = <p style={{ margin: "24px 0" }}>Spaced</p>;

export const NoJump: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => (
    <div>
      <div className="space-y-2">
        <Own title="Last">{margins}</Own>
      </div>
      <div className="space-y-2">
        <Own title="Followed">{margins}</Own>
        <div data-testid="after-followed">after</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Own title="Gap">
          <DemoToggle />
        </Own>
        <div data-testid="after-gap">after</div>
      </div>
      <div style={{ transform: "scale(0.5)", transformOrigin: "top left" }}>
        <Own title="Scaled">
          <div style={{ height: 100 }} />
        </Own>
        <div data-testid="after-scaled">after</div>
      </div>
      <div className="space-y-2">
        <Own title="Wrapped">
          <div>{margins}</div>
        </Own>
        <div data-testid="after-wrapped">after</div>
      </div>
      <div>
        <Own title="Bordered" bodyClassName="border-4 p-2">
          <DemoToggle />
        </Own>
        <div data-testid="after-bordered">after</div>
      </div>
      <div className="space-y-2">
        <Own title="Both" bodyClassName="mt-2">
          {margins}
        </Own>
        <div data-testid="after-both">after</div>
      </div>
      <div data-testid="end">end</div>
    </div>
  ),
  play: async ({ canvas }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const header = (name: string) => canvas.getByRole("button", { name });
    await expectNoJump(header("Scaled"), canvas.getByTestId("after-scaled"));
    await expectNoJump(header("Gap"), canvas.getByTestId("after-gap"));
    await expectNoJump(
      header("Followed"),
      canvas.getByTestId("after-followed"),
    );
    await expectNoJump(header("Wrapped"), canvas.getByTestId("after-wrapped"));
    await expectNoJump(header("Both"), canvas.getByTestId("after-both"));
    // Chromium draws a border under 1px as 1px, so each edge can still step by that.
    await expectNoJump(
      header("Bordered"),
      canvas.getByTestId("after-bordered"),
      3,
    );
  },
};

export const Reversed: Story = {
  tags: ["!dev", "!autodocs"],
  play: async ({ canvas }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const header = canvas.getByRole("button", { name: "Display" });
    const body = bodyOf(header);
    const full = body.getBoundingClientRect().height;

    await userEvent.click(header);
    await expect(body).toHaveAttribute("inert");
    const closing = body.getAnimations()[0];
    if (!closing) throw new Error("no fold animation");
    closing.pause();
    closing.currentTime = 60;
    const halfway = body.getBoundingClientRect().height;
    await expect(halfway).toBeLessThan(full);

    await userEvent.click(header);
    const opening = body.getAnimations()[0];
    if (!opening) throw new Error("no fold animation");
    opening.pause();
    opening.currentTime = 0;
    await expect(
      Math.abs(body.getBoundingClientRect().height - halfway),
    ).toBeLessThan(1);
    opening.finish();
    await expect(body).not.toHaveAttribute("inert");
    await waitFor(() => expect(body.getBoundingClientRect().height).toBe(full));
  },
};

export const ThemeTiming: Story = {
  tags: ["!dev", "!autodocs"],
  decorators: [
    (Story) => (
      <div
        ref={(el) => {
          el?.style.setProperty("--default-transition-duration", "1s");
        }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const header = canvas.getByRole("button", { name: "Display" });
    await userEvent.click(header);
    await expect(
      bodyOf(header).getAnimations()[0]?.effect?.getTiming().duration,
    ).toBe(1000);
  },
};

export const ThemeTimingOff: Story = {
  tags: ["!dev", "!autodocs"],
  decorators: [
    (Story) => (
      <div
        ref={(el) => {
          el?.style.setProperty("--default-transition-duration", "0s");
        }}
      >
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const header = canvas.getByRole("button", { name: "Display" });
    await userEvent.click(header);
    await expect(
      bodyOf(header).getAnimations()[0]?.effect?.getTiming().duration,
    ).toBe(0);
  },
};

const ExpandAll = () => {
  const [open, setOpen] = useState(false);
  const toggle = () => {
    setOpen(!open);
  };
  return (
    <div>
      <Disclosure title="Outer" open={open} onToggle={toggle}>
        <Disclosure title="Inner" open={open} onToggle={toggle}>
          <div style={{ height: 200 }} />
        </Disclosure>
      </Disclosure>
      <div data-testid="after">after</div>
    </div>
  );
};

export const OpenedTogether: Story = {
  tags: ["!dev", "!autodocs"],
  render: () => <ExpandAll />,
  play: async ({ canvas }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const header = canvas.getByRole("button", { name: "Outer" });
    const top = () => canvas.getByTestId("after").getBoundingClientRect().top;
    await userEvent.click(header);
    const animation = bodyOf(header).getAnimations()[0];
    if (!animation) throw new Error("no fold animation");
    const inner = bodyOf(canvas.getByRole("button", { name: "Inner" }));
    for (const each of [animation, ...inner.getAnimations()]) each.pause();
    animation.currentTime = 149.9;
    for (const each of inner.getAnimations()) each.currentTime = 149.9;
    const full = top();
    for (const each of [animation, ...inner.getAnimations()]) each.finish();
    await waitFor(() => expect(bodyOf(header).style.overflow).toBe(""));
    await expect(Math.abs(top() - full)).toBeLessThan(1);

    const rest = top();
    await userEvent.click(header);
    const closing = bodyOf(header).getAnimations()[0];
    if (!closing) throw new Error("no fold animation");
    for (const each of [closing, ...inner.getAnimations()]) each.pause();
    closing.currentTime = 0;
    for (const each of inner.getAnimations()) each.currentTime = 0;
    await expect(Math.abs(top() - rest)).toBeLessThan(1);
  },
};

export const ScrollingBody: Story = {
  tags: ["!dev", "!autodocs"],
  args: {
    bodyClassName: "h-48 overflow-y-auto",
    children: <div style={{ height: 800 }} />,
  },
  play: async ({ canvas }) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const header = canvas.getByRole("button", { name: "Display" });
    const body = bodyOf(header);
    body.scrollTop = 300;
    await userEvent.click(header);
    body.getAnimations()[0]?.pause();
    await expect(body.scrollTop).toBe(300);
  },
};
