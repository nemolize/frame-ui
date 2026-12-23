import type { Decorator } from "@storybook/react-vite";
import { useState } from "react";

// `<Story args>` comes back as `args` on the next render, told apart by these.
const wrappers = new WeakSet<object>();

// Do not write back with `updateArgs`: play functions then fail in the built
// Storybook and a dragged slider steps backwards.
export const withArgState = (
  prop: string,
  callback: string,
  next: (value: unknown, sent: unknown) => unknown = (_, sent) => sent,
): Decorator =>
  function ArgStateDecorator(Story, { args }) {
    const arg = args[prop];
    const notify = args[callback];
    const [state, setState] = useState({ arg, value: arg, notify });
    const echoed = typeof notify === "function" && wrappers.has(notify);
    if (
      !echoed &&
      (!Object.is(state.arg, arg) || !Object.is(state.notify, notify))
    ) {
      const value = Object.is(state.arg, arg) ? state.value : arg;
      setState({ arg, value, notify });
    }
    const wrapper = (sent: unknown) => {
      if (typeof state.notify === "function") state.notify(sent);
      setState((held) => ({ ...held, value: next(held.value, sent) }));
    };
    wrappers.add(wrapper);
    return (
      <Story args={{ ...args, [prop]: state.value, [callback]: wrapper }} />
    );
  };
