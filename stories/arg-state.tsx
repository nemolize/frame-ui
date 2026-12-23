import { useState } from "react";

type ArgStateProps<T> = {
  readonly arg: T;
  readonly children: (
    value: T,
    setValue: (value: T) => void,
  ) => React.ReactNode;
};

// `useArgs` updates do not re-render under Vitest, so the value is also held here.
export const ArgState = <T,>({ arg, children }: ArgStateProps<T>) => {
  const [state, setState] = useState({ arg, value: arg });
  if (!Object.is(state.arg, arg)) setState({ arg, value: arg });
  return children(state.value, (value) => {
    setState({ arg, value });
  });
};
